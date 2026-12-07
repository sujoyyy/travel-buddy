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
  GeoPoint,
  geocodeLocation,
  haversineKm,
  VerifiedPlace,
} from "./google-maps";
import {
  CompleteJourneyPlan,
  HotelRecommendation,
  ItineraryStop,
  JourneyMapPoint,
  PlannedDay,
  TripPlanInput,
} from "./types";

const MODEL_CANDIDATES = [
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-2.5-pro",
];

function parseGeminiJsonText(rawText: string): Record<string, unknown> {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

async function generateGeminiJson(prompt: string): Promise<Record<string, unknown>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in .env.local");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: unknown;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });
      const result = await model.generateContent(prompt);
      const rawText = result.response.text();
      return parseGeminiJsonText(rawText);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        err instanceof SyntaxError ||
        msg.includes("503") ||
        msg.includes("429") ||
        msg.includes("404") ||
        msg.toLowerCase().includes("json") ||
        msg.toLowerCase().includes("high demand") ||
        msg.toLowerCase().includes("overloaded");
      if (!isRetryable) throw err;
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

export async function generateCompleteJourneyPlan(
  input: TripPlanInput
): Promise<CompleteJourneyPlan> {
  // 1. Geocode origin, destination, and optional stops + fetch route + Places API (if configured)
  const [originGeo, destGeo, placesBundle] = await Promise.all([
    geocodeLocation(input.fromCity),
    geocodeLocation(input.destination),
    discoverDestinationPlaces(
      input.destination,
      input.interests,
      input.accommodationPreference,
      input.foodPreferences
    ),
  ]);

  const { metrics: routeMetrics, routesConfigured } =
    await computeIntercityRoute(originGeo, destGeo, input.transport);

  const dataSources = buildDataSourceStatus(
    placesBundle.placesConfigured,
    routesConfigured
  );

  // Pull any matching curated local destination context as additional factual grounding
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
      ? "2 to 3 unhurried stops per full sightseeing day"
      : input.pace === "Balanced"
        ? "3 to 4 geographically clustered stops per full sightseeing day"
        : "5 to 6 packed stops per full sightseeing day starting around 7:30 AM";

  const perPersonBudget = Math.round(input.budget / input.travellers);
  const roomsNeeded =
    input.travellerType === "Solo"
      ? 1
      : Math.max(1, Math.ceil(input.travellers / 2));
  const targetNightlyCap =
    input.nights > 0
      ? Math.max(800, Math.round((input.budget * 0.36) / (input.nights * roomsNeeded)))
      : 0;
  const verifiedContextText = placesBundle.placesConfigured
    ? `VERIFIED GOOGLE PLACES DATA (prefer these real names, addresses, coordinates, ratings & hours):\nAttractions: ${JSON.stringify(
        placesBundle.attractions.map((p) => ({
          name: p.name,
          address: p.address,
          lat: p.lat,
          lng: p.lng,
          rating: p.rating,
          hours: p.openingHours,
        }))
      )}\nStays: ${JSON.stringify(
        placesBundle.stays.map((p) => ({
          name: p.name,
          address: p.address,
          lat: p.lat,
          lng: p.lng,
          rating: p.rating,
        }))
      )}\nRestaurants: ${JSON.stringify(
        placesBundle.restaurants.map((p) => ({
          name: p.name,
          address: p.address,
          lat: p.lat,
          lng: p.lng,
          rating: p.rating,
        }))
      )}`
    : `NOTE: Live Google Places API is NOT configured. Recommend ONLY real, well-known, iconic attractions, neighbourhoods, and real existing hospitality stays in ${input.destination}. Set "openingHours": null unless widely fixed, and do NOT invent star ratings.${
        curatedDest
          ? `\nCurated factual attractions in ${curatedDest.name}: ${curatedDest.attractions
              .map((a) => `${a.name} (${a.location}, entry ${a.entryFee})`)
              .join("; ")}`
          : ""
      }`;

  const prompt = `You are a senior personal travel architect planning an Indian journey.
Construct a connected, chronological, practical door-to-door itinerary strictly grounded in real geography and the user's constraints.

USER PROFILE & CONSTRAINTS:
- Origin: ${input.fromCity}${originGeo ? ` (${originGeo.lat.toFixed(4)}, ${originGeo.lng.toFixed(4)})` : ""}
- Final Destination: ${input.destination}${destGeo ? ` (${destGeo.lat.toFixed(4)}, ${destGeo.lng.toFixed(4)})` : ""}
- Intermediate Cities Requested: ${input.extraStops.length > 0 ? input.extraStops.join(", ") : "None"}
- Dates: ${input.startDate} to ${input.endDate} (${input.totalDays} Days / ${input.nights} Nights)
- Travellers: ${input.travellers} (${input.travellerType})
- Total Group Budget: ₹${input.budget} (approx ₹${perPersonBudget} per person)
- Target Nightly Room Budget: ~₹${targetNightlyCap}/night across ${roomsNeeded} room(s) (${input.accommodationPreference}) — stays & transport recommendations MUST fit this tier!
- Preferred Transport: ${input.transport}
- Measured Route Baseline: ~${routeMetrics.distanceKm ?? "unknown"} km, ~${routeMetrics.durationText}
- Travel Pace: ${input.pace} -> MUST follow: ${stopsCountRule}
- Accommodation Tier: ${input.accommodationPreference}
- Interests: ${input.interests.length > 0 ? input.interests.join(", ") : "Balanced highlights"}
- Food Preferences: ${input.foodPreferences.length > 0 ? input.foodPreferences.join(", ") : "Local specialties"}
- Special Requirements: ${input.specialRequirements || "None"}

${verifiedContextText}

CRITICAL PLANNING RULES:
1. Return ONLY valid JSON matching the exact schema below.
2. Outbound & Return Journeys: Clearly specify realistic departure/arrival hubs (e.g., Kempegowda International Airport BLR -> Netaji Subhas Chandra Bose Airport CCU for Flight, or railway stations for Train, or highway route + real en-route highway stops for Road Trip).
3. Geographic Clustering: Every day MUST have an "areaFocus" (neighbourhood/zone) so stops on the same day are geographically close to each other in logical visiting order. Mention distance & travel time from the previous stop.
4. Return Journey on Day ${input.totalDays}: Day ${input.totalDays} MUST account for hotel checkout, last-day morning buffer if feasible, and transfer to the station/airport/highway for the return journey to ${input.fromCity}.
5. Concise Copy: Keep "overview" to 1 crisp sentence (max 18 words) and every stop "description" to 1 short practical tip (max 14 words). No filler prose.
6. Coordinates: Provide accurate decimal "lat" and "lng" for each hotel and stop near ${input.destination}.
7. Budget Honesty: Your "budgetHints" must reflect ${input.accommodationPreference}, ${input.transport}, and ₹${input.budget} scale.
8. Accommodation: Recommend 2 real stays in ${input.destination} matching "${input.accommodationPreference}" and ₹${input.budget}.
9. Special Requirements & Pace: Honour "${input.specialRequirements || "None"}" and "${input.foodPreferences.join(", ") || "Local food"}".

OUTPUT JSON SCHEMA:
{
  "overview": "2-sentence personalized executive summary of this journey from ${input.fromCity} to ${input.destination}.",
  "outbound": {
    "departureHub": "Exact station/airport/starting point in ${input.fromCity}",
    "arrivalHub": "Exact station/airport/entry hub in ${input.destination}",
    "arrivalTransfer": "Realistic local transport from hub to hotel zone + approx transfer time",
    "notes": "Practical advice for booking/timing this leg",
    "enRouteStops": [
      { "name": "Real en-route town/landmark (only for road trips or multi-city, else empty array)", "reason": "Why stop here", "distanceFromOriginKm": 120 }
    ]
  },
  "accommodations": [
    {
      "name": "Real hotel/homestay/hostel name in ${input.destination}",
      "areaOrAddress": "Neighbourhood / street address",
      "category": "${input.accommodationPreference}",
      "estimatedNightlyInr": 3200,
      "distanceFromAttractions": "e.g., 1.8 km from key Day 1 attractions",
      "matchReason": "Why this stay fits the traveller profile, pace, and ₹${input.budget} budget"
    }
  ],
  "days": [
    {
      "day": 1,
      "title": "Short descriptive theme for Day 1",
      "areaFocus": "Specific zone/district (e.g., Central & Maidan Heritage Zone)",
      "summary": "1-sentence flow of the day",
      "stops": [
        {
          "timeSlot": "Morning | Midday | Afternoon | Evening | Night",
          "suggestedTime": "09:30 AM",
          "name": "Real attraction, restaurant, or transit point",
          "type": "Attraction | Food | Transit | Stay | Experience | En-route Stop",
          "description": "Concrete, practical visitor tip & what to see/order",
          "addressOrArea": "Street / neighbourhood",
          "visitDuration": "1.5 hours",
          "distanceFromPrevious": "2.4 km from hotel",
          "travelTimeFromPrevious": "15 mins",
          "recommendedTransport": "Metro / Auto / Cab / Walk",
          "entryFeeInr": 50,
          "entryFeeNote": "Est. ₹50 (Indian nationals) or Free",
          "lat": 22.5448,
          "lng": 88.3426
        }
      ]
    }
  ],
  "returnJourney": {
    "departurePoint": "Hotel / checkout zone in ${input.destination}",
    "arrivalPoint": "${input.fromCity} home arrival hub",
    "transferNote": "When to leave accommodation for airport/station/highway",
    "notes": "Practical return timing advice"
  },
  "budgetHints": {
    "estimatedOneWayTransportPerPersonInr": 5500,
    "estimatedNightlyHotelInr": 3500,
    "estimatedDailyLocalTransitPerPersonInr": 450,
    "estimatedDailyFoodPerPersonInr": 1000,
    "estimatedActivitiesTotalInr": 1500
  },
  "realismWarnings": []
}`;

  const raw = await generateGeminiJson(prompt);

  // Validate and enrich stops with real geocoding / Places API data
  const rawOutbound = (raw.outbound ?? {}) as Record<string, unknown>;
  const rawReturn = (raw.returnJourney ?? {}) as Record<string, unknown>;
  const rawHotels = Array.isArray(raw.accommodations)
    ? (raw.accommodations as Array<Record<string, unknown>>)
    : [];
  const rawDays = Array.isArray(raw.days)
    ? (raw.days as Array<Record<string, unknown>>)
    : [];
  const budgetHints = (raw.budgetHints ?? {}) as Record<string, unknown>;

  // Use verified Google Places or Gemini-provided coordinates clamped near destination (avoids slow Nominatim round-trips)
  const clampNearDest = (
    rawLat: unknown,
    rawLng: unknown,
    fallbackOffsetLat: number,
    fallbackOffsetLng: number
  ): { lat: number | null; lng: number | null } => {
    const latNum = typeof rawLat === "number" ? rawLat : null;
    const lngNum = typeof rawLng === "number" ? rawLng : null;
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

  // Normalize Hotels
  const accommodations: HotelRecommendation[] = rawHotels.slice(0, 3).map((h, idx) => {
    const name = String(h.name ?? `${input.accommodationPreference} in ${input.destination}`);
    const matched = matchVerifiedPlace(name, placesBundle.stays);
    const coords = matched
      ? { lat: matched.lat, lng: matched.lng }
      : clampNearDest(h.lat, h.lng, (idx - 1) * 0.008, (idx - 1) * 0.008);
    const lat = coords.lat;
    const lng = coords.lng;

    return {
      id: `hotel-${idx + 1}`,
      name: matched?.name ?? name,
      areaOrAddress: matched?.address || String(h.areaOrAddress ?? input.destination),
      category: String(h.category ?? input.accommodationPreference),
      estimatedNightlyInr: Math.max(600, Math.round(Number(h.estimatedNightlyInr) || 2800)),
      nights: input.nights,
      distanceFromAttractions: String(h.distanceFromAttractions ?? "Central access"),
      rating: matched?.rating ?? null,
      ratingNote: matched?.rating
        ? `${matched.rating.toFixed(1)} ★ (Google Places)`
        : "Check live rating on booking site",
      matchReason: String(
        h.matchReason ?? `Matches ${input.accommodationPreference} preference and group budget.`
      ),
      lat,
      lng,
      infoUrl: matched?.mapsUrl ?? buildGoogleMapsSearchUrl(`${name} ${input.destination}`, lat, lng),
      isVerifiedPlace: Boolean(matched),
    };
  });

  // Normalize Days & Stops chronologically
  const days: PlannedDay[] = Array.from({ length: input.totalDays }, (_, dayIdx) => {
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
      const lat = coords.lat;
      const lng = coords.lng;

      let distLabel = String(s.distanceFromPrevious ?? "");
      let timeLabel = String(s.travelTimeFromPrevious ?? "");

      if (prevCoord && lat != null && lng != null) {
        const km = haversineKm(prevCoord, { lat, lng });
        if (!distLabel || distLabel === "null") {
          distLabel = km <= 0 ? "< 1 km" : `~${km} km`;
        }
        if (!timeLabel || timeLabel === "null") {
          timeLabel = km <= 1 ? "8–12 mins" : formatDuration(Math.max(10, km * 3.5));
        }
        prevCoord = { lat, lng };
      }

      const feeNum = Math.max(0, Math.round(Number(s.entryFeeInr) || 0));

      return {
        id: `d${dayNum}-s${sIdx + 1}`,
        timeSlot: (["Morning", "Midday", "Afternoon", "Evening", "Night"].includes(
          String(s.timeSlot)
        )
          ? String(s.timeSlot)
          : sIdx === 0
            ? "Morning"
            : sIdx === 1
              ? "Afternoon"
              : "Evening") as ItineraryStop["timeSlot"],
        suggestedTime: String(s.suggestedTime ?? "10:00 AM"),
        name: matched?.name ?? name,
        type: (["Attraction", "Food", "Transit", "Stay", "Experience", "En-route Stop"].includes(
          String(s.type)
        )
          ? String(s.type)
          : "Attraction") as ItineraryStop["type"],
        description: String(s.description ?? ""),
        addressOrArea: matched?.address || String(s.addressOrArea ?? input.destination),
        visitDuration: String(s.visitDuration ?? "1.5 hours"),
        distanceFromPrevious: distLabel || "Local transfer",
        travelTimeFromPrevious: timeLabel || "15 mins",
        recommendedTransport: String(s.recommendedTransport ?? "Local Cab / Auto"),
        openingHours: matched?.openingHours ?? null,
        entryFeeInr: feeNum,
        entryFeeNote:
          feeNum === 0
            ? "Free / Pay on consumption"
            : String(s.entryFeeNote ?? `Est. ₹${feeNum}`),
        directionsUrl:
          matched?.mapsUrl ??
          buildGoogleMapsDirectionsUrl(
            sIdx === 0 ? accommodations[0]?.areaOrAddress || input.destination : String(rawStops[sIdx - 1]?.name ?? input.destination),
            `${name}, ${input.destination}`
          ),
        lat,
        lng,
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
  });

  // Fetch real square thumbnails & hotel photos in parallel (capped, cached)
  await Promise.all([
    ...accommodations.map(async (hotel) => {
      const matched = matchVerifiedPlace(hotel.name, placesBundle.stays);
      if (matched?.imageUrl) {
        hotel.imageUrl = matched.imageUrl;
      } else {
        hotel.imageUrl = await fetchPlaceThumbnail(hotel.name, input.destination);
      }
    }),
    ...days.flatMap((d) =>
      d.stops.map(async (stop) => {
        if (stop.type === "Transit") return;
        const matched = matchVerifiedPlace(stop.name, verifiedPool);
        stop.imageUrl =
          matched?.imageUrl ??
          (await fetchPlaceThumbnail(stop.name, input.destination));
      })
    ),
  ]);

  // Compute deterministic 9-category budget breakdown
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
    estimatedDailyFoodPerPersonInr: Number(budgetHints.estimatedDailyFoodPerPersonInr),
    estimatedActivitiesTotalInr: Number(budgetHints.estimatedActivitiesTotalInr),
  });

  const outboundCost =
    budget.items.find((i) => i.category === "Outbound transport")?.amountInr ?? 0;
  const returnCost =
    budget.items.find((i) => i.category === "Return transport")?.amountInr ?? 0;

  // Build synchronized Map Points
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

  // Realism warnings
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
      `${input.fromCity} to ${input.destination} is ~${routeMetrics.distanceKm} km (~${routeMetrics.durationText} each way). For a ${input.totalDays}-day trip by ${input.transport}, most of your time is spent in transit—consider switching to Flight + Cab or adding 2+ days.`
    );
  }

  const rawEnRoute = Array.isArray(rawOutbound.enRouteStops)
    ? (rawOutbound.enRouteStops as Array<Record<string, unknown>>)
    : [];

  return {
    id: `plan-${Date.now()}`,
    summary: {
      fromCity: input.fromCity,
      destination: input.destination,
      extraStops: input.extraStops,
      routeLabel:
        input.extraStops.length > 0
          ? `${input.fromCity} → ${input.extraStops.join(" → ")} → ${input.destination}`
          : `${input.fromCity} → ${input.destination}`,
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
        rawOutbound.arrivalTransfer ?? "Local taxi/cab transfer to accommodation"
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
          typeof e.distanceFromOriginKm === "number" ? e.distanceFromOriginKm : null,
        lat: null,
        lng: null,
        directionsUrl: buildGoogleMapsSearchUrl(String(e.name ?? input.destination)),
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
        rawReturn.transferNote ?? "Depart accommodation 2.5 hours prior to scheduled departure."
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
  };
}
