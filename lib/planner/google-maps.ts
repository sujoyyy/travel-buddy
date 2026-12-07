import { DataSourceStatus, TransportMode } from "./types";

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

const geoCache = new Map<string, { value: GeoPoint | null; expiresAt: number }>();
const placeCache = new Map<string, { value: VerifiedPlace[]; expiresAt: number }>();
const thumbCache = new Map<string, { value: string | null; expiresAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30;

export async function fetchPlaceThumbnail(
  placeName: string,
  destination: string
): Promise<string | null> {
  const cleanTitle = placeName
    .split("(")[0]
    .split("&")[0]
    .trim();
  const key = `${cleanTitle.toLowerCase()}|${destination.toLowerCase()}`;
  const cached = thumbCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const searchWikiThumb = async (query: string): Promise<string | null> => {
    try {
      const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=1&prop=pageimages&pithumbsize=240&format=json&origin=*`;
      const res = await fetch(url, {
        headers: { "User-Agent": "TravelBuddy-Planner/1.0" },
        signal: AbortSignal.timeout(2500),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
      };
      const pages = data.query?.pages ? Object.values(data.query.pages) : [];
      return pages[0]?.thumbnail?.source ?? null;
    } catch {
      return null;
    }
  };

  let thumb = await searchWikiThumb(`${cleanTitle} ${destination}`);
  if (!thumb) {
    thumb = await searchWikiThumb(cleanTitle);
  }

  thumbCache.set(key, { value: thumb, expiresAt: Date.now() + CACHE_TTL_MS });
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

export async function geocodeLocation(query: string): Promise<GeoPoint | null> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const cached = geoCache.get(normalized);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const mapsKey = getGoogleMapsApiKey();
  if (mapsKey) {
    try {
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
          geoCache.set(normalized, { value: point, expiresAt: Date.now() + CACHE_TTL_MS });
          return point;
        }
      }
    } catch {
      // Fallback to Nominatim below
    }
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${query}, India`)}&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { "User-Agent": "TravelBuddy-Planner/1.0" },
      signal: AbortSignal.timeout(4500),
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
        geoCache.set(normalized, { value: point, expiresAt: Date.now() + CACHE_TTL_MS });
        return point;
      }
    }
  } catch {
    // Return null if offline/timed out
  }

  geoCache.set(normalized, { value: null, expiresAt: Date.now() + 60_000 });
  return null;
}

async function searchGooglePlacesText(
  textQuery: string,
  category: VerifiedPlace["category"],
  mapsKey: string,
  maxResultCount = 6
): Promise<VerifiedPlace[]> {
  const cacheKey = `${category}:${textQuery.toLowerCase()}`;
  const cached = placeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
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
      signal: AbortSignal.timeout(5000),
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

    placeCache.set(cacheKey, { value: list, expiresAt: Date.now() + CACHE_TTL_MS });
    return list;
  } catch {
    return [];
  }
}

export async function discoverDestinationPlaces(
  destination: string,
  interests: string[],
  accommodationPreference: string,
  foodPreferences: string[]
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

  const [attractions, stays, restaurants] = await Promise.all([
    searchGooglePlacesText(`${interestHint} in ${destination}, India`, "Attraction", mapsKey, 10),
    searchGooglePlacesText(`${accommodationPreference} in ${destination}, India`, "Stay", mapsKey, 5),
    searchGooglePlacesText(`best ${foodHint} restaurants in ${destination}, India`, "Food", mapsKey, 6),
  ]);

  return {
    attractions,
    stays,
    restaurants,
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
  mode: TransportMode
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

  // Straight-line baseline for air or fallback
  const airKm = haversineKm(origin, destination);

  if (mode === "Flight + Cab") {
    const flightMinutes = Math.max(75, Math.round((airKm / 680) * 60 + 55));
    return {
      metrics: {
        distanceKm: airKm,
        durationMinutes: flightMinutes,
        durationText: `${formatDuration(flightMinutes)} flight (+ airport transfers)`,
        polyline: [
          [origin.lat, origin.lng],
          [destination.lat, destination.lng],
        ],
        isLiveRoute: Boolean(mapsKey),
      },
      routesConfigured: Boolean(mapsKey),
    };
  }

  if (mapsKey) {
    try {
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
          travelMode: mode === "Self-drive / Road Trip" ? "DRIVE" : "DRIVE",
        }),
        signal: AbortSignal.timeout(5000),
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
          return {
            metrics: {
              distanceKm: roadKm,
              durationMinutes: minutes,
              durationText: formatDuration(minutes),
              polyline: poly,
              isLiveRoute: true,
            },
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
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=simplified&geometries=geojson`;
    const res = await fetch(osrmUrl, { signal: AbortSignal.timeout(4500) });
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
        return {
          metrics: {
            distanceKm: roadKm,
            durationMinutes: minutes,
            durationText: formatDuration(minutes),
            polyline: coords,
            isLiveRoute: false,
          },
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

  return {
    metrics: {
      distanceKm: estRoadKm,
      durationMinutes: estMinutes,
      durationText: formatDuration(estMinutes),
      polyline: [
        [origin.lat, origin.lng],
        [destination.lat, destination.lng],
      ],
      isLiveRoute: false,
    },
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
