import { Destination, SavedPlace } from "./types";

const STORAGE_KEY = "travelbuddy_saved_places_v2";
const CHANGE_EVENT = "tb-saved-places-changed";
let memoryCache: SavedPlace[] | null = null;

export function getSavedPlaces(): SavedPlace[] {
  if (typeof window === "undefined") return [];
  if (memoryCache) return memoryCache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memoryCache = [];
      return memoryCache;
    }
    memoryCache = JSON.parse(raw) as SavedPlace[];
    return memoryCache;
  } catch {
    return [];
  }
}

function saveList(list: SavedPlace[]) {
  memoryCache = list;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function isDestinationSaved(slug: string, list?: SavedPlace[]): boolean {
  const items = list ?? getSavedPlaces();
  return items.some(
    (p) => p.destinationSlug === slug && p.type === "Destination"
  );
}

export function toggleDestinationSaved(destination: Destination): SavedPlace[] {
  const current = getSavedPlaces();
  const exists = current.some(
    (p) => p.destinationSlug === destination.slug && p.type === "Destination"
  );

  const next = exists
    ? current.filter(
        (p) =>
          !(p.destinationSlug === destination.slug && p.type === "Destination")
      )
    : [
        {
          id: `sp-${destination.slug}-${Date.now()}`,
          name: destination.name,
          destination: `${destination.state}, ${destination.region}`,
          destinationSlug: destination.slug,
          type: "Destination" as const,
          image: destination.image,
          note: destination.tagline,
          savedAt: "Just now",
        },
        ...current,
      ];

  saveList(next);
  return next;
}

export function removeSavedPlaceById(id: string): SavedPlace[] {
  const next = getSavedPlaces().filter((p) => p.id !== id);
  saveList(next);
  return next;
}

export function subscribeSavedPlaces(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
