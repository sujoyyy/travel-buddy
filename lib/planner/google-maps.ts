import { DataSourceStatus, TransportMode } from "./types";
import { TtlCache } from "./cache";
import { MetricsTracker } from "./telemetry";

export interface GeoPoint {
  name: string;
  lat: number;
  lng: number;
  displayName?: string;
}

export interface VerifiedPlace {
  placeId: string;
  name: string;
  category: "Attraction" | "Food" | "Stay";
  address: string;
  lat: number;
  lng: number;
  rating: number | null;
  openingHours: string | null;
  mapsUrl: string;
  imageUrl?: string | null;
  priceLevel?: string;
}

export interface RouteMetrics {
  distanceKm: number | null;
  durationMinutes: number | null;
  durationText: string;
  polyline: Array<[number, number]>;
  isLiveRoute: boolean;
}

const geoCache = new TtlCache<GeoPoint | null>(1000 * 60 * 60 * 6, 400);
const routeCache = new TtlCache<RouteMetrics>(1000 * 60 * 60 * 2, 300);
const placeCache = new TtlCache<VerifiedPlace[]>(1000 * 60 * 60 * 2, 300);
const thumbCache = new TtlCache<string | null>(1000 * 60 * 60 * 12, 600);

const KNOWN_INDIAN_CITY_COORDS: Record<string, GeoPoint> = {
  "new delhi": { name: "New Delhi", lat: 28.6139, lng: 77.209 },
  delhi: { name: "Delhi", lat: 28.6139, lng: 77.209 },
  mumbai: { name: "Mumbai", lat: 19.076, lng: 72.8777 },
  bengaluru: { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  bangalore: { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  kolkata: { name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  chennai: { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  hyderabad: { name: "Hyderabad", lat: 17.385, lng: 78.4867 },
  pune: { name: "Pune", lat: 18.5204, lng: 73.8567 },
  jaipur: { name: "Jaipur", lat: 26.9124, lng: 75.7873 },
  udaipur: { name: "Udaipur", lat: 24.5854, lng: 73.7125 },
  darjeeling: { name: "Darjeeling", lat: 27.041, lng: 88.2663 },
  leh: { name: "Leh", lat: 34.1526, lng: 77.5771 },
  "leh & ladakh": { name: "Leh & Ladakh", lat: 34.1526, lng: 77.5771 },
  goa: { name: "Goa", lat: 15.2993, lng: 74.124 },
  "south goa": { name: "South Goa", lat: 15.172, lng: 74.02 },
  munnar: { name: "Munnar", lat: 10.0889, lng: 77.0595 },
  "munnar & alleppey": { name: "Munnar & Alleppey", lat: 9.8, lng: 76.7 },
  rishikesh: { name: "Rishikesh", lat: 30.0869, lng: 78.2676 },
  manali: { name: "Manali", lat: 32.2432, lng: 77.1892 },
  shillong: { name: "Shillong", lat: 25.5788, lng: 91.8933 },
  varanasi: { name: "Varanasi", lat: 25.3176, lng: 82.9739 },
  agra: { name: "Agra", lat: 27.1767, lng: 78.0081 },
  jodhpur: { name: "Jodhpur", lat: 26.2389, lng: 73.0243 },
  jaisalmer: { name: "Jaisalmer", lat: 26.9157, lng: 70.9083 },
  kochi: { name: "Kochi", lat: 9.9312, lng: 76.2673 },
  shimla: { name: "Shimla", lat: 31.1048, lng: 77.1734 },
  pondicherry: { name: "Pondicherry", lat: 11.9416, lng: 79.8083 },
  ahmedabad: { name: "Ahmedabad", lat: 23.0225, lng: 72.5714 },
};

export async function fetchPlaceThumbnail(
  placeName: string,
  destination: string,
  metrics?: MetricsTracker
): Promise<string | null> {
  const cleanTitle = placeName
    .split("(")[0]
    .split("&")[0]
    .trim();
  const key = `${cleanTitle.toLowerCase()}|${destination.toLowerCase()}`;
  const cached = thumbCache.get(key);
  if (cached.hit) {
    if (metrics) metrics.cacheHits++;
    return cached.value;
  }
  if (metrics) metrics.cacheMisses++;

  const searchWikiThumb = async (query: string): Promise<string | null> => {
    try {
      if (metrics) metrics.externalApiCalls++;
      const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=3&prop=pageimages&pithumbsize=240&format=json&origin=*`;
      const res = await fetch(url, {
        headers: { "User-Agent": "TravelBuddy-Planner/1.0" },
        signal: AbortSignal.timeout(2200),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        query?: {
          pages?: Record<
            string,
            { title?: string; thumbnail?: { source?: string } }
          >;
        };
      };
      const pages = data.query?.pages ? Object.values(data.query.pages) : [];
      const keywords = cleanTitle
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 3);
      const matched = pages.find((p) => {
        if (!p.thumbnail?.source || !p.title) return false;
        const t = p.title.toLowerCase();
        return keywords.some((kw) => t.includes(kw));
      });
      return matched?.thumbnail?.source ?? null;
    } catch {
      return null;
    }
  };

  let thumb = await searchWikiThumb(cleanTitle);
  if (!thumb) {
    thumb = await searchWikiThumb(`${cleanTitle} ${destination}`);
  }

  thumbCache.set(key, thumb);
  return thumb;
}

export function getGoogleMapsApiKey(): string | null {
  const key = process.env.GOOGLE_MAPS_API_KEY?.trim();
  return key ? key : null;
}

export function buildGoogleMapsSearchUrl(query: string, lat?: number | null, lng?: number | null): string {
  if (lat != null && lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${query} ${lat},${lng}`)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildGoogleMapsDirectionsUrl(origin: string, destination: string, mode?: TransportMode): string {
  const travelMode =
    mode === "Self-drive / Road Trip"
      ? "driving"
      : mode === "Train (IRCTC)" || mode === "Volvo / Bus"
        ? "transit"
        : "driving";
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=${travelMode}`;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)));
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${Math.max(5, Math.round(minutes))} mins`;
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export async function geocodeLocation(
  query: string,
  metrics?: MetricsTracker
): Promise<GeoPoint | null> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const known = KNOWN_INDIAN_CITY_COORDS[normalized];
  if (known) {
    if (metrics) metrics.cacheHits++;
    return known;
  }

  const cached = geoCache.get(normalized);
  if (cached.hit) {
    if (metrics) metrics.cacheHits++;
    return cached.value;
  }
  if (metrics) metrics.cacheMisses++;

  const mapsKey = getGoogleMapsApiKey();
  if (mapsKey) {
    try {
      if (metrics) metrics.externalApiCalls++;
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": mapsKey,
          "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.location",
        },
        body: JSON.stringify({
          textQuery: `${query}, India`,
          maxResultCount: 1,
        }),
        signal: AbortSignal.timeout(3500),
      });
      if (res.ok) {
        const data = await res.json();
        const p = data.places?.[0];
        if (p?.location?.latitude != null && p?.location?.longitude != null) {
          const point: GeoPoint = {
            name: p.displayName?.text ?? query,
            lat: p.location.latitude,
            lng: p.location.longitude,
            displayName: p.formattedAddress,
          };
          geoCache.set(normalized, point);
          return point;
        }
      }
    } catch {
      // Fallback to Nominatim below
    }
  }

  try {
    if (metrics) metrics.externalApiCalls++;
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${query}, India`)}&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { "User-Agent": "TravelBuddy-Planner/1.0" },
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const arr = await res.json();
      if (Array.isArray(arr) && arr[0]?.lat && arr[0]?.lon) {
        const point: GeoPoint = {
          name: query,
          lat: Number(arr[0].lat),
          lng: Number(arr[0].lon),
          displayName: arr[0].display_name,
        };
        geoCache.set(normalized, point);
        return point;
      }
    }
  } catch {
    // Return null if offline/timed out
  }

  geoCache.set(normalized, null, 60_000);
  return null;
}

async function searchGooglePlacesText(
  textQuery: string,
  category: VerifiedPlace["category"],
  mapsKey: string,
  maxResultCount = 6,
  metrics?: MetricsTracker
): Promise<VerifiedPlace[]> {
  const cacheKey = `${category}:${textQuery.toLowerCase()}`;
  const cached = placeCache.get(cacheKey);
  if (cached.hit) {
    if (metrics) metrics.cacheHits++;
    return cached.value;
  }
  if (metrics) metrics.cacheMisses++;

  try {
    if (metrics) metrics.externalApiCalls++;
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": mapsKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.regularOpeningHours.weekdayDescriptions,places.googleMapsUri,places.priceLevel,places.photos",
      },
      body: JSON.stringify({
        textQuery,
        maxResultCount,
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];

    const data = await res.json();
    const list: VerifiedPlace[] = (data.places ?? [])
      .filter((p: Record<string, unknown>) => {
        const loc = p.location as { latitude?: number; longitude?: number } | undefined;
        return loc?.latitude != null && loc?.longitude != null;
      })
      .map((p: Record<string, unknown>) => {
        const loc = p.location as { latitude: number; longitude: number };
        const displayName = (p.displayName as { text?: string } | undefined)?.text ?? "";
        const hours = (p.regularOpeningHours as { weekdayDescriptions?: string[] } | undefined)
          ?.weekdayDescriptions;
        const photoName = (p.photos as Array<{ name?: string }> | undefined)?.[0]?.name;
        return {
          placeId: String(p.id ?? displayName),
          name: displayName,
          category,
          address: String(p.formattedAddress ?? ""),
          lat: loc.latitude,
          lng: loc.longitude,
          rating: typeof p.rating === "number" ? p.rating : null,
          openingHours: hours?.[0] ?? null,
          mapsUrl: String(
            p.googleMapsUri ?? buildGoogleMapsSearchUrl(displayName, loc.latitude, loc.longitude)
          ),
          imageUrl: photoName
            ? `/api/place-photo?name=${encodeURIComponent(photoName)}`
            : null,
          priceLevel: typeof p.priceLevel === "string" ? p.priceLevel : undefined,
        };
      });

    placeCache.set(cacheKey, list);
    return list;
  } catch {
    return [];
  }
}

export function deduplicatePlaces(places: VerifiedPlace[], limit: number): VerifiedPlace[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const out: VerifiedPlace[] = [];

  for (const p of places) {
    const normName = p.name.trim().toLowerCase();
    if (seenIds.has(p.placeId) || seenNames.has(normName)) continue;
    seenIds.add(p.placeId);
    seenNames.add(normName);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

export async function discoverDestinationPlaces(
  destination: string,
  interests: string[],
  accommodationPreference: string,
  foodPreferences: string[],
  metrics?: MetricsTracker
): Promise<{
  attractions: VerifiedPlace[];
  stays: VerifiedPlace[];
  restaurants: VerifiedPlace[];
  placesConfigured: boolean;
}> {
  const mapsKey = getGoogleMapsApiKey();
  if (!mapsKey) {
    return {
      attractions: [],
      stays: [],
      restaurants: [],
      placesConfigured: false,
    };
  }

  const interestHint = interests.length > 0 ? interests.slice(0, 2).join(" ") : "top tourist attractions";
  const foodHint = foodPreferences.length > 0 ? foodPreferences.join(" ") : "local cuisine";

  const [attrRes, stayRes, restRes] = await Promise.allSettled([
    searchGooglePlacesText(`${interestHint} in ${destination}, India`, "Attraction", mapsKey, 8, metrics),
    searchGooglePlacesText(`${accommodationPreference} in ${destination}, India`, "Stay", mapsKey, 4, metrics),
    searchGooglePlacesText(`best ${foodHint} restaurants in ${destination}, India`, "Food", mapsKey, 5, metrics),
  ]);

  return {
    attractions: deduplicatePlaces(attrRes.status === "fulfilled" ? attrRes.value : [], 6),
    stays: deduplicatePlaces(stayRes.status === "fulfilled" ? stayRes.value : [], 3),
    restaurants: deduplicatePlaces(restRes.status === "fulfilled" ? restRes.value : [], 4),
    placesConfigured: true,
  };
}

function decodePolyline(encoded: string): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let b: number;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    points.push([lat / 1e5, lng / 1e5]);
  }
  return points;
}

export async function computeIntercityRoute(
  origin: GeoPoint | null,
  destination: GeoPoint | null,
  mode: TransportMode,
  metrics?: MetricsTracker
): Promise<{ metrics: RouteMetrics; routesConfigured: boolean }> {
  const mapsKey = getGoogleMapsApiKey();
  if (!origin || !destination) {
    return {
      metrics: {
        distanceKm: null,
        durationMinutes: null,
        durationText: "Estimated by route",
        polyline: [],
        isLiveRoute: false,
      },
      routesConfigured: Boolean(mapsKey),
    };
  }

  const routeKey = `${origin.lat.toFixed(2)},${origin.lng.toFixed(2)}->${destination.lat.toFixed(2)},${destination.lng.toFixed(2)}:${mode}`;
  const cachedRoute = routeCache.get(routeKey);
  if (cachedRoute.hit) {
    if (metrics) metrics.cacheHits++;
    return { metrics: cachedRoute.value, routesConfigured: Boolean(mapsKey) };
  }
  if (metrics) metrics.cacheMisses++;

  // Straight-line baseline for air or fallback
  const airKm = haversineKm(origin, destination);

  if (mode === "Flight + Cab") {
    const flightMinutes = Math.max(75, Math.round((airKm / 680) * 60 + 55));
    const result: RouteMetrics = {
      distanceKm: airKm,
      durationMinutes: flightMinutes,
      durationText: `${formatDuration(flightMinutes)} flight (+ airport transfers)`,
      polyline: [
        [origin.lat, origin.lng],
        [destination.lat, destination.lng],
      ],
      isLiveRoute: Boolean(mapsKey),
    };
    routeCache.set(routeKey, result);
    return {
      metrics: result,
      routesConfigured: Boolean(mapsKey),
    };
  }

  if (mapsKey) {
    try {
      if (metrics) metrics.externalApiCalls++;
      const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": mapsKey,
          "X-Goog-FieldMask": "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline",
        },
        body: JSON.stringify({
          origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
          destination: { location: { latLng: { latitude: destination.lat, longitude: destination.lng } } },
          travelMode: "DRIVE",
        }),
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const data = await res.json();
        const route = data.routes?.[0];
        if (route) {
          const roadKm = Math.round((route.distanceMeters ?? airKm * 1250) / 1000);
          const rawSecs = Number(String(route.duration ?? "0s").replace("s", ""));
          let minutes = Math.round(rawSecs / 60);
          if (mode === "Train (IRCTC)") minutes = Math.round((roadKm / 62) * 60);
          if (mode === "Volvo / Bus") minutes = Math.round(minutes * 1.2);
          const poly = route.polyline?.encodedPolyline
            ? decodePolyline(route.polyline.encodedPolyline)
            : [
                [origin.lat, origin.lng] as [number, number],
                [destination.lat, destination.lng] as [number, number],
              ];
          const result: RouteMetrics = {
            distanceKm: roadKm,
            durationMinutes: minutes,
            durationText: formatDuration(minutes),
            polyline: poly,
            isLiveRoute: true,
          };
          routeCache.set(routeKey, result);
          return {
            metrics: result,
            routesConfigured: true,
          };
        }
      }
    } catch {
      // Fallback to OSRM below
    }
  }

  // OSRM open road routing (accurate distance + road geometry without requiring Google key)
  try {
    if (metrics) metrics.externalApiCalls++;
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=simplified&geometries=geojson`;
    const res = await fetch(osrmUrl, { signal: AbortSignal.timeout(3500) });
    if (res.ok) {
      const data = await res.json();
      const route = data.routes?.[0];
      if (route) {
        const roadKm = Math.round(route.distance / 1000);
        let minutes = Math.round(route.duration / 60);
        if (mode === "Train (IRCTC)") minutes = Math.round((roadKm / 62) * 60);
        if (mode === "Volvo / Bus") minutes = Math.round(minutes * 1.25);
        const coords: Array<[number, number]> = Array.isArray(route.geometry?.coordinates)
          ? route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng])
          : [
              [origin.lat, origin.lng],
              [destination.lat, destination.lng],
            ];
        const result: RouteMetrics = {
          distanceKm: roadKm,
          durationMinutes: minutes,
          durationText: formatDuration(minutes),
          polyline: coords,
          isLiveRoute: false,
        };
        routeCache.set(routeKey, result);
        return {
          metrics: result,
          routesConfigured: Boolean(mapsKey),
        };
      }
    }
  } catch {
    // Fallback to Haversine road multiplier
  }

  const estRoadKm = Math.round(airKm * 1.22);
  const avgSpeedKmh =
    mode === "Train (IRCTC)" ? 60 : mode === "Volvo / Bus" ? 45 : 52;
  const estMinutes = Math.max(60, Math.round((estRoadKm / avgSpeedKmh) * 60));

  const fallbackResult: RouteMetrics = {
    distanceKm: estRoadKm,
    durationMinutes: estMinutes,
    durationText: formatDuration(estMinutes),
    polyline: [
      [origin.lat, origin.lng],
      [destination.lat, destination.lng],
    ],
    isLiveRoute: false,
  };
  routeCache.set(routeKey, fallbackResult, 5 * 60_000);
  return {
    metrics: fallbackResult,
    routesConfigured: Boolean(mapsKey),
  };
}

export function buildDataSourceStatus(
  placesConfigured: boolean,
  routesConfigured: boolean
): DataSourceStatus {
  if (placesConfigured && routesConfigured) {
    return {
      placesConfigured: true,
      routesConfigured: true,
      geocodingSource: "Google Places",
      routingSource: "Google Routes API",
      notice:
        "Places, addresses, ratings, and route distances are grounded with Google Maps Platform. Ticket and hotel prices are clearly marked estimates.",
    };
  }
  return {
    placesConfigured: false,
    routesConfigured: false,
    geocodingSource: "OpenStreetMap Nominatim",
    routingSource: "OSRM / Distance Matrix Estimate",
    notice:
      "GOOGLE_MAPS_API_KEY is not configured in .env.local. Coordinates and route geometry use OpenStreetMap/OSRM; live Google Places ratings, opening hours, and live ticket/hotel prices are omitted rather than fabricated.",
  };
}
