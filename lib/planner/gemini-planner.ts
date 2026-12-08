import { GoogleGenerativeAI } from "@google/generative-ai";
import { DESTINATIONS } from "@/lib/mock-data/destinations";
import { calculateTripBudget } from "./budget";
import {
  buildDataSourceStatus,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  computeIntercityRoute,
  discoverDestinationPlaces,
  fetchPlaceThumbnail,
  formatDuration,
  geocodeLocation,
  haversineKm,
  VerifiedPlace,
} from "./google-maps";
import { MetricsTracker } from "./telemetry";
import {
  CompleteJourneyPlan,
  HotelRecommendation,
  ItineraryStop,
  JourneyMapPoint,
  PlannedDay,
  TripPlanInput,
} from "./types";
import { fetchDestinationWeather, WeatherSummary } from "./weather";

const SYSTEM_INSTRUCTION = `You are TravelBuddy's Indian travel architect.
Return ONLY valid JSON matching the requested schema.
Rules:
- Cluster stops geographically per day using real landmarks and neighbourhoods.
- Keep overview <= 18 words and each stop description <= 14 words.
- Provide decimal lat/lng near the destination for each hotel and stop.
- Never claim estimated fares are live booking prices.
- Include realistic departure/arrival hubs and Day N return transfer.`;

function getModelCandidates(): string[] {
  const primary = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
  const fallback = process.env.GEMINI_FALLBACK_MODEL?.trim() || "gemini-flash-latest";
  return Array.from(
    new Set([primary, "gemini-flash-lite-latest", "gemini-3.5-flash-lite", fallback])
  );
}

function parseGeminiJsonText(rawText: string): Record<string, unknown> {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function isTransientError(err: unknown): boolean {
  if (err instanceof SyntaxError) return true;
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (
    msg.includes("api_key_invalid") ||
    msg.includes("400") ||
    msg.includes("401") ||
    msg.includes("403")
  ) {
    return false;
  }
  return (
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("404") ||
    msg.includes("timeout") ||
    msg.includes("network") ||
    msg.includes("json") ||
    msg.includes("high demand") ||
    msg.includes("overloaded")
  );
}

async function sleepWithJitter(attempt: number, retryAfterSec?: number): Promise<void> {
  const baseMs = retryAfterSec ? retryAfterSec * 1000 : 400 * Math.pow(2, attempt);
  const jitter = Math.floor(Math.random() * 250);
  await new Promise((r) => setTimeout(r, Math.min(3500, baseMs + jitter)));
}

async function generateGeminiJson(
  prompt: string,
  metrics: MetricsTracker
): Promise<Record<string, unknown>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in .env.local");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const candidates = getModelCandidates();
  let lastError: unknown;

  for (const modelName of candidates) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        metrics.externalApiCalls++;
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: SYSTEM_INSTRUCTION,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
            maxOutputTokens: 6500,
          },
        });
        const result = await model.generateContent(prompt);
        const usage = result.response.usageMetadata;
        if (usage) {
          metrics.tokenUsage = {
            promptTokens: usage.promptTokenCount ?? 0,
            candidateTokens: usage.candidatesTokenCount ?? 0,
            totalTokens: usage.totalTokenCount ?? 0,
          };
        }
        metrics.modelUsed = modelName;
        return parseGeminiJsonText(result.response.text());
      } catch (err) {
        lastError = err;
        if (!isTransientError(err)) {
          throw err;
        }
        metrics.retries++;
        const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
        // On 503/404 model overload, fail over immediately to the next candidate instead of sleeping
        if (msg.includes("503") || msg.includes("404") || msg.includes("high demand")) {
          break;
        }
        if (attempt === 0) {
          await sleepWithJitter(attempt);
        }
      }
    }
  }

  throw lastError;
}

function addDaysIso(startIso: string, offsetDays: number): string {
  const d = new Date(startIso);
  if (Number.isNaN(d.getTime())) return startIso;
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function matchVerifiedPlace(
  name: string,
  pool: VerifiedPlace[]
): VerifiedPlace | undefined {
  const lower = name.toLowerCase().trim();
  return (
    pool.find((p) => p.name.toLowerCase() === lower) ??
    pool.find(
      (p) =>
        p.name.toLowerCase().includes(lower) || lower.includes(p.name.toLowerCase())
    )
  );
}

export type PlannerProgressEvent =
  | {
      stage: "route";
      data: {
        routeLabel: string;
        distanceKm: number | null;
        durationText: string;
      };
    }
  | {
      stage: "discovery";
      data: {
        weather: WeatherSummary | null;
        placesConfigured: boolean;
      };
    }
  | {
      stage: "itinerary";
      data: { daysCount: number };
    }
  | {
      stage: "complete";
      plan: CompleteJourneyPlan;
    };

// Deduplicate identical concurrent in-flight plan generations
const inFlightPlans = new Map<string, Promise<CompleteJourneyPlan>>();

export async function generateCompleteJourneyPlan(
  input: TripPlanInput,
  onProgress?: (event: PlannerProgressEvent) => void
): Promise<CompleteJourneyPlan> {
  const dedupKey = onProgress ? null : JSON.stringify(input);
  if (dedupKey && inFlightPlans.has(dedupKey)) {
    return inFlightPlans.get(dedupKey)!;
  }

  const run = async (): Promise<CompleteJourneyPlan> => {
    const metrics = new MetricsTracker();

    // STAGE 1: Geocode origin & destination concurrently, then compute route
    const tRoute0 = Date.now();
    const [originGeo, destGeo] = await Promise.all([
      geocodeLocation(input.fromCity, metrics),
      geocodeLocation(input.destination, metrics),
    ]);

    const { metrics: routeMetrics, routesConfigured } =
      await computeIntercityRoute(originGeo, destGeo, input.transport, metrics);
    metrics.routeMs = Date.now() - tRoute0;

    const routeLabel =
      input.extraStops.length > 0
        ? `${input.fromCity} → ${input.extraStops.join(" → ")} → ${input.destination}`
        : `${input.fromCity} → ${input.destination}`;

    onProgress?.({
      stage: "route",
      data: {
        routeLabel,
        distanceKm: routeMetrics.distanceKm,
        durationText: routeMetrics.durationText,
      },
    });

    // STAGE 2: Independent discovery (Places + Weather) concurrently
    const tDisc0 = Date.now();
    const [placesResult, weatherResult] = await Promise.allSettled([
      discoverDestinationPlaces(
        input.destination,
        input.interests,
        input.accommodationPreference,
        input.foodPreferences,
        metrics
      ),
      fetchDestinationWeather(
        destGeo?.lat ?? null,
        destGeo?.lng ?? null,
        input.startDate,
        input.endDate,
        metrics
      ),
    ]);
    metrics.discoveryMs = Date.now() - tDisc0;

    const placesBundle =
      placesResult.status === "fulfilled"
        ? placesResult.value
        : { attractions: [], stays: [], restaurants: [], placesConfigured: false };
    const weather =
      weatherResult.status === "fulfilled" ? weatherResult.value : null;

    const dataSources = buildDataSourceStatus(
      placesBundle.placesConfigured,
      routesConfigured
    );

    onProgress?.({
      stage: "discovery",
      data: {
        weather,
        placesConfigured: placesBundle.placesConfigured,
      },
    });

    // STAGE 3: Candidate filtering + Gemini structured itinerary generation
    const curatedDest = DESTINATIONS.find(
      (d) =>
        d.name.toLowerCase().includes(input.destination.toLowerCase()) ||
        input.destination.toLowerCase().includes(d.name.toLowerCase())
    );

    const verifiedPool: VerifiedPlace[] = [
      ...placesBundle.attractions,
      ...placesBundle.stays,
      ...placesBundle.restaurants,
    ];

    const stopsCountRule =
      input.pace === "Relaxed"
        ? "2-3 stops/day"
        : input.pace === "Balanced"
          ? "3-4 stops/day"
          : "5-6 stops/day";

    const perPersonBudget = Math.round(input.budget / input.travellers);
    const roomsNeeded =
      input.travellerType === "Solo"
        ? 1
        : Math.max(1, Math.ceil(input.travellers / 2));
    const targetNightlyCap =
      input.nights > 0
        ? Math.max(
            800,
            Math.round((input.budget * 0.36) / (input.nights * roomsNeeded))
          )
        : 0;

    // Candidate selection: send only concise, deduplicated top candidates
    const candidateBlock = placesBundle.placesConfigured
      ? `Verified candidates:
Attractions: ${JSON.stringify(
          placesBundle.attractions.map((p) => ({
            n: p.name,
            a: p.address,
            lat: p.lat,
            lng: p.lng,
          }))
        )}
Stays: ${JSON.stringify(
          placesBundle.stays.map((p) => ({
            n: p.name,
            a: p.address,
            lat: p.lat,
            lng: p.lng,
          }))
        )}
Food: ${JSON.stringify(
          placesBundle.restaurants.map((p) => ({
            n: p.name,
            a: p.address,
            lat: p.lat,
            lng: p.lng,
          }))
        )}`
      : curatedDest
        ? `Curated landmarks in ${curatedDest.name}: ${curatedDest.attractions
            .slice(0, 4)
            .map((a) => `${a.name} (${a.location}, ${a.entryFee})`)
            .join("; ")}`
        : "";

    const prompt = `Plan a ${input.totalDays}D/${input.nights}N trip: ${routeLabel}
Dates: ${input.startDate} to ${input.endDate}
Group: ${input.travellers} ${input.travellerType} | Budget: ₹${input.budget} (~₹${perPersonBudget}/pax) | Stay target: ~₹${targetNightlyCap}/nt (${input.accommodationPreference})
Mode: ${input.transport} (~${routeMetrics.distanceKm ?? "?"}km, ${routeMetrics.durationText}) | Pace: ${input.pace} (${stopsCountRule})
Interests: ${input.interests.join(", ") || "Highlights"} | Food: ${input.foodPreferences.join(", ") || "Local"} | Notes: ${input.specialRequirements || "None"}
${weather ? `Weather: ${weather.summaryText}` : ""}
${candidateBlock}

JSON Schema:
{
  "overview": "1 concise sentence",
  "outbound": { "departureHub": "", "arrivalHub": "", "arrivalTransfer": "", "notes": "", "enRouteStops": [{ "name": "", "reason": "", "distanceFromOriginKm": 120 }] },
  "accommodations": [{ "name": "", "areaOrAddress": "", "category": "${input.accommodationPreference}", "estimatedNightlyInr": ${targetNightlyCap || 2500}, "distanceFromAttractions": "", "matchReason": "", "lat": 0, "lng": 0 }],
  "days": [{ "day": 1, "title": "", "areaFocus": "", "summary": "", "stops": [{ "timeSlot": "Morning", "suggestedTime": "09:30 AM", "name": "", "type": "Attraction", "description": "", "addressOrArea": "", "visitDuration": "1.5 hours", "distanceFromPrevious": "", "travelTimeFromPrevious": "", "recommendedTransport": "", "entryFeeInr": 0, "entryFeeNote": "Free", "lat": 0, "lng": 0 }] }],
  "returnJourney": { "departurePoint": "", "arrivalPoint": "", "transferNote": "", "notes": "" },
  "budgetHints": { "estimatedOneWayTransportPerPersonInr": 0, "estimatedNightlyHotelInr": ${targetNightlyCap || 2500}, "estimatedDailyLocalTransitPerPersonInr": 450, "estimatedDailyFoodPerPersonInr": 900, "estimatedActivitiesTotalInr": 1000 },
  "realismWarnings": []
}`;

    const tGem0 = Date.now();
    const raw = await generateGeminiJson(prompt, metrics);
    metrics.geminiMs = Date.now() - tGem0;

    onProgress?.({
      stage: "itinerary",
      data: { daysCount: input.totalDays },
    });

    const rawOutbound = (raw.outbound ?? {}) as Record<string, unknown>;
    const rawReturn = (raw.returnJourney ?? {}) as Record<string, unknown>;
    const rawHotels = Array.isArray(raw.accommodations)
      ? (raw.accommodations as Array<Record<string, unknown>>)
      : [];
    const rawDays = Array.isArray(raw.days)
      ? (raw.days as Array<Record<string, unknown>>)
      : [];
    const budgetHints = (raw.budgetHints ?? {}) as Record<string, unknown>;

    const clampNearDest = (
      rawLat: unknown,
      rawLng: unknown,
      fallbackOffsetLat: number,
      fallbackOffsetLng: number
    ): { lat: number | null; lng: number | null } => {
      const latNum = typeof rawLat === "number" && rawLat !== 0 ? rawLat : null;
      const lngNum = typeof rawLng === "number" && rawLng !== 0 ? rawLng : null;
      if (destGeo && latNum != null && lngNum != null) {
        if (haversineKm(destGeo, { lat: latNum, lng: lngNum }) <= 65) {
          return { lat: latNum, lng: lngNum };
        }
      }
      if (!destGeo && latNum != null && lngNum != null) {
        return { lat: latNum, lng: lngNum };
      }
      return destGeo
        ? {
            lat: Number((destGeo.lat + fallbackOffsetLat).toFixed(5)),
            lng: Number((destGeo.lng + fallbackOffsetLng).toFixed(5)),
          }
        : { lat: null, lng: null };
    };

    const accommodations: HotelRecommendation[] = rawHotels
      .slice(0, 2)
      .map((h, idx) => {
        const name = String(
          h.name ?? `${input.accommodationPreference} in ${input.destination}`
        );
        const matched = matchVerifiedPlace(name, placesBundle.stays);
        const coords = matched
          ? { lat: matched.lat, lng: matched.lng }
          : clampNearDest(h.lat, h.lng, (idx - 1) * 0.008, (idx - 1) * 0.008);

        return {
          id: `hotel-${idx + 1}`,
          name: matched?.name ?? name,
          areaOrAddress:
            matched?.address || String(h.areaOrAddress ?? input.destination),
          category: String(h.category ?? input.accommodationPreference),
          estimatedNightlyInr: Math.max(
            600,
            Math.round(Number(h.estimatedNightlyInr) || targetNightlyCap || 2500)
          ),
          nights: input.nights,
          distanceFromAttractions: String(
            h.distanceFromAttractions ?? "Central access"
          ),
          rating: matched?.rating ?? null,
          ratingNote: matched?.rating
            ? `${matched.rating.toFixed(1)} ★ (Google Places)`
            : "Check live rating on booking site",
          matchReason: String(
            h.matchReason ??
              `Matches ${input.accommodationPreference} preference and budget.`
          ),
          lat: coords.lat,
          lng: coords.lng,
          imageUrl: matched?.imageUrl ?? null,
          infoUrl:
            matched?.mapsUrl ??
            buildGoogleMapsSearchUrl(
              `${name} ${input.destination}`,
              coords.lat,
              coords.lng
            ),
          isVerifiedPlace: Boolean(matched),
        };
      });

    const days: PlannedDay[] = Array.from(
      { length: input.totalDays },
      (_, dayIdx) => {
        const dayObj = rawDays[dayIdx] ?? {};
        const dayNum = dayIdx + 1;
        const dateStr = addDaysIso(input.startDate, dayIdx);
        const rawStops = Array.isArray(dayObj.stops)
          ? (dayObj.stops as Array<Record<string, unknown>>)
          : [];

        let prevCoord: { lat: number; lng: number } | null =
          accommodations[0]?.lat != null && accommodations[0]?.lng != null
            ? { lat: accommodations[0].lat, lng: accommodations[0].lng }
            : destGeo;

        const stops: ItineraryStop[] = rawStops.map((s, sIdx) => {
          const name = String(s.name ?? `Stop ${sIdx + 1}`);
          const matched = matchVerifiedPlace(name, verifiedPool);
          const coords = matched
            ? { lat: matched.lat, lng: matched.lng }
            : clampNearDest(
                s.lat,
                s.lng,
                Math.sin(dayNum * 3 + sIdx) * 0.018,
                Math.cos(dayNum * 3 + sIdx) * 0.018
              );

          let distLabel = String(s.distanceFromPrevious ?? "");
          let timeLabel = String(s.travelTimeFromPrevious ?? "");

          if (prevCoord && coords.lat != null && coords.lng != null) {
            const km = haversineKm(prevCoord, {
              lat: coords.lat,
              lng: coords.lng,
            });
            if (!distLabel || distLabel === "null") {
              distLabel = km <= 0 ? "< 1 km" : `~${km} km`;
            }
            if (!timeLabel || timeLabel === "null") {
              timeLabel =
                km <= 1
                  ? "8–12 mins"
                  : formatDuration(Math.max(10, km * 3.5));
            }
            prevCoord = { lat: coords.lat, lng: coords.lng };
          }

          const feeNum = Math.max(0, Math.round(Number(s.entryFeeInr) || 0));

          return {
            id: `d${dayNum}-s${sIdx + 1}`,
            timeSlot: ([
              "Morning",
              "Midday",
              "Afternoon",
              "Evening",
              "Night",
            ].includes(String(s.timeSlot))
              ? String(s.timeSlot)
              : sIdx === 0
                ? "Morning"
                : sIdx === 1
                  ? "Afternoon"
                  : "Evening") as ItineraryStop["timeSlot"],
            suggestedTime: String(s.suggestedTime ?? "10:00 AM"),
            name: matched?.name ?? name,
            type: ([
              "Attraction",
              "Food",
              "Transit",
              "Stay",
              "Experience",
              "En-route Stop",
            ].includes(String(s.type))
              ? String(s.type)
              : "Attraction") as ItineraryStop["type"],
            description: String(s.description ?? ""),
            addressOrArea:
              matched?.address || String(s.addressOrArea ?? input.destination),
            visitDuration: String(s.visitDuration ?? "1.5 hours"),
            distanceFromPrevious: distLabel || "Local transfer",
            travelTimeFromPrevious: timeLabel || "15 mins",
            recommendedTransport: String(
              s.recommendedTransport ?? "Local Cab / Auto"
            ),
            openingHours: matched?.openingHours ?? null,
            entryFeeInr: feeNum,
            entryFeeNote:
              feeNum === 0
                ? "Free"
                : String(s.entryFeeNote ?? `Est. ₹${feeNum}`),
            directionsUrl:
              matched?.mapsUrl ??
              buildGoogleMapsDirectionsUrl(
                sIdx === 0
                  ? accommodations[0]?.areaOrAddress || input.destination
                  : String(rawStops[sIdx - 1]?.name ?? input.destination),
                `${name}, ${input.destination}`
              ),
            lat: coords.lat,
            lng: coords.lng,
            imageUrl: matched?.imageUrl ?? null,
            isVerifiedPlace: Boolean(matched),
          };
        });

        return {
          day: dayNum,
          date: dateStr,
          title: String(dayObj.title ?? `Day ${dayNum} in ${input.destination}`),
          areaFocus: String(dayObj.areaFocus ?? input.destination),
          summary: String(dayObj.summary ?? ""),
          stops,
        };
      }
    );

    // Fetch missing thumbnails in parallel with non-blocking Promise.allSettled
    const tThumb0 = Date.now();
    await Promise.allSettled([
      ...accommodations.map(async (hotel) => {
        if (!hotel.imageUrl) {
          hotel.imageUrl = await fetchPlaceThumbnail(
            hotel.name,
            input.destination,
            metrics
          );
        }
      }),
      ...days.flatMap((d) =>
        d.stops.map(async (stop) => {
          if (stop.type === "Transit" || stop.imageUrl) return;
          stop.imageUrl = await fetchPlaceThumbnail(
            stop.name,
            input.destination,
            metrics
          );
        })
      ),
    ]);
    metrics.thumbnailsMs = Date.now() - tThumb0;

    // STAGE 4: Deterministic budget
    const budget = calculateTripBudget(input, days, routeMetrics.distanceKm, {
      estimatedOneWayTransportPerPersonInr: Number(
        budgetHints.estimatedOneWayTransportPerPersonInr
      ),
      estimatedNightlyHotelInr:
        accommodations[0]?.estimatedNightlyInr ??
        Number(budgetHints.estimatedNightlyHotelInr),
      estimatedDailyLocalTransitPerPersonInr: Number(
        budgetHints.estimatedDailyLocalTransitPerPersonInr
      ),
      estimatedDailyFoodPerPersonInr: Number(
        budgetHints.estimatedDailyFoodPerPersonInr
      ),
      estimatedActivitiesTotalInr: Number(
        budgetHints.estimatedActivitiesTotalInr
      ),
    });

    const outboundCost =
      budget.items.find((i) => i.category === "Outbound transport")?.amountInr ??
      0;
    const returnCost =
      budget.items.find((i) => i.category === "Return transport")?.amountInr ??
      0;

    // Synchronized Map Points (reuses exact same underlying hotel & stop records)
    const mapPoints: JourneyMapPoint[] = [];
    if (originGeo) {
      mapPoints.push({
        id: "origin",
        label: `Start: ${input.fromCity}`,
        type: "Origin",
        day: 0,
        lat: originGeo.lat,
        lng: originGeo.lng,
        description: `Departure via ${input.transport}`,
        addressOrArea: String(rawOutbound.departureHub ?? input.fromCity),
        timing: input.startDate,
        directionsUrl: buildGoogleMapsDirectionsUrl(
          input.fromCity,
          input.destination,
          input.transport
        ),
      });
    }

    accommodations.forEach((h) => {
      if (h.lat != null && h.lng != null) {
        mapPoints.push({
          id: h.id,
          label: h.name,
          type: "Stay",
          day: 0,
          lat: h.lat,
          lng: h.lng,
          description: `${h.category} · Est. ₹${h.estimatedNightlyInr.toLocaleString("en-IN")}/night`,
          addressOrArea: h.areaOrAddress,
          timing: `${input.nights} night(s)`,
          directionsUrl: h.infoUrl,
        });
      }
    });

    days.forEach((d) => {
      d.stops.forEach((s) => {
        if (s.lat != null && s.lng != null) {
          mapPoints.push({
            id: s.id,
            label: s.name,
            type:
              s.type === "Food"
                ? "Food"
                : s.type === "Transit"
                  ? "Transit"
                  : s.type === "En-route Stop"
                    ? "En-route"
                    : "Attraction",
            day: d.day,
            lat: s.lat,
            lng: s.lng,
            description: s.description,
            addressOrArea: s.addressOrArea,
            timing: `Day ${d.day} · ${s.suggestedTime}`,
            directionsUrl: s.directionsUrl,
          });
        }
      });
    });

    const realismWarnings: string[] = Array.isArray(raw.realismWarnings)
      ? raw.realismWarnings.map((w) => String(w))
      : [];

    if (
      routeMetrics.distanceKm &&
      routeMetrics.distanceKm > 850 &&
      input.totalDays <= 2 &&
      input.transport !== "Flight + Cab"
    ) {
      realismWarnings.push(
        `${input.fromCity} to ${input.destination} is ~${routeMetrics.distanceKm} km (~${routeMetrics.durationText} each way). Consider Flight + Cab or adding 2+ days.`
      );
    }

    const rawEnRoute = Array.isArray(rawOutbound.enRouteStops)
      ? (rawOutbound.enRouteStops as Array<Record<string, unknown>>)
      : [];

    const finalPlan: CompleteJourneyPlan = {
      id: `plan-${Date.now()}`,
      summary: {
        fromCity: input.fromCity,
        destination: input.destination,
        extraStops: input.extraStops,
        routeLabel,
        startDate: input.startDate,
        endDate: input.endDate,
        totalDays: input.totalDays,
        nights: input.nights,
        travellers: input.travellers,
        travellerType: input.travellerType,
        pace: input.pace,
        transport: input.transport,
        accommodationPreference: input.accommodationPreference,
        foodPreferences: input.foodPreferences,
        specialRequirements: input.specialRequirements,
        overview: String(
          raw.overview ??
            `Personalized ${input.totalDays}-day journey from ${input.fromCity} to ${input.destination}.`
        ),
      },
      dataSources,
      outbound: {
        from: input.fromCity,
        to: input.destination,
        mode: input.transport,
        distanceKm: routeMetrics.distanceKm,
        durationText: routeMetrics.durationText,
        estimatedCostInr: outboundCost,
        departureHub: String(rawOutbound.departureHub ?? input.fromCity),
        arrivalHub: String(rawOutbound.arrivalHub ?? input.destination),
        arrivalTransfer: String(
          rawOutbound.arrivalTransfer ?? "Local cab transfer to stay"
        ),
        notes: String(rawOutbound.notes ?? ""),
        directionsUrl: buildGoogleMapsDirectionsUrl(
          input.fromCity,
          input.destination,
          input.transport
        ),
        isEstimated: true,
        enRouteStops: rawEnRoute.slice(0, 4).map((e) => ({
          name: String(e.name ?? ""),
          reason: String(e.reason ?? ""),
          distanceFromOriginKm:
            typeof e.distanceFromOriginKm === "number"
              ? e.distanceFromOriginKm
              : null,
          lat: null,
          lng: null,
          directionsUrl: buildGoogleMapsSearchUrl(
            String(e.name ?? input.destination)
          ),
        })),
      },
      accommodations,
      days,
      returnJourney: {
        from: input.destination,
        to: input.fromCity,
        mode: input.transport,
        distanceKm: routeMetrics.distanceKm,
        durationText: routeMetrics.durationText,
        estimatedCostInr: returnCost,
        departurePoint: String(rawReturn.departurePoint ?? input.destination),
        arrivalPoint: String(rawReturn.arrivalPoint ?? input.fromCity),
        transferNote: String(
          rawReturn.transferNote ??
            "Depart stay 2.5 hours before scheduled departure."
        ),
        notes: String(rawReturn.notes ?? ""),
        directionsUrl: buildGoogleMapsDirectionsUrl(
          input.destination,
          input.fromCity,
          input.transport
        ),
        isEstimated: true,
      },
      budget,
      mapPoints,
      routePolyline: routeMetrics.polyline,
      realismWarnings,
      weather,
      metrics: metrics.toJSON(),
    };

    onProgress?.({ stage: "complete", plan: finalPlan });
    return finalPlan;
  };

  if (dedupKey) {
    const promise = run().finally(() => inFlightPlans.delete(dedupKey));
    inFlightPlans.set(dedupKey, promise);
    return promise;
  }

  return run();
}
