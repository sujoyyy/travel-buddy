import {
  AccommodationPreference,
  TransportMode,
  TravelPace,
  TravellerType,
  TripPlanInput,
} from "./types";

const VALID_TRAVELLER_TYPES: TravellerType[] = [
  "Solo",
  "Couple",
  "Family",
  "Friends",
];
const VALID_PACES: TravelPace[] = ["Relaxed", "Balanced", "Packed"];
const VALID_TRANSPORTS: TransportMode[] = [
  "Flight + Cab",
  "Train (IRCTC)",
  "Self-drive / Road Trip",
  "Volvo / Bus",
];
const VALID_ACCOMMODATIONS: AccommodationPreference[] = [
  "Hostel / Budget",
  "Boutique Homestay",
  "3-Star Hotel",
  "4-Star / Resort",
  "Luxury Heritage",
];

export type ValidationResult =
  | { ok: true; data: TripPlanInput }
  | { ok: false; error: string };

export function validateTripInput(raw: Record<string, unknown>): ValidationResult {
  const fromCity = String(raw.fromCity ?? "").trim();
  const destination = String(raw.destination ?? "").trim();

  if (!fromCity || !destination) {
    return {
      ok: false,
      error: "Please provide both a starting location and a final destination.",
    };
  }

  if (fromCity.toLowerCase() === destination.toLowerCase()) {
    return {
      ok: false,
      error: "Starting location and final destination cannot be the same city.",
    };
  }

  const startDate = String(raw.startDate ?? "").trim();
  const endDate = String(raw.endDate ?? "").trim();

  if (!startDate || !endDate) {
    return {
      ok: false,
      error: "Please select both departure and return dates.",
    };
  }

  const startMs = Date.parse(startDate);
  const endMs = Date.parse(endDate);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
    return {
      ok: false,
      error: "Return date must be on or after the departure date.",
    };
  }

  const totalDays = Math.min(
    14,
    Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1)
  );
  const nights = Math.max(0, totalDays - 1);

  const travellers = Math.min(20, Math.max(1, Number(raw.travellers) || 1));
  const budget = Number(raw.budget);
  if (Number.isNaN(budget) || budget < 1000) {
    return {
      ok: false,
      error: "Please enter a valid total budget of at least ₹1,000.",
    };
  }

  const travellerType = VALID_TRAVELLER_TYPES.includes(
    raw.travellerType as TravellerType
  )
    ? (raw.travellerType as TravellerType)
    : "Solo";

  const pace = VALID_PACES.includes(raw.pace as TravelPace)
    ? (raw.pace as TravelPace)
    : "Balanced";

  const transport = VALID_TRANSPORTS.includes(raw.transport as TransportMode)
    ? (raw.transport as TransportMode)
    : "Train (IRCTC)";

  const accommodationPreference = VALID_ACCOMMODATIONS.includes(
    raw.accommodationPreference as AccommodationPreference
  )
    ? (raw.accommodationPreference as AccommodationPreference)
    : (() => {
        const rooms =
          travellerType === "Solo" ? 1 : Math.max(1, Math.ceil(travellers / 2));
        const nightlyShare = nights > 0 ? (budget * 0.36) / (nights * rooms) : 0;
        if (nightlyShare >= 8500) return "Luxury Heritage";
        if (nightlyShare >= 5000) return "4-Star / Resort";
        if (nightlyShare >= 3000) return "3-Star Hotel";
        if (nightlyShare >= 1700) return "Boutique Homestay";
        return "Hostel / Budget";
      })();

  const extraStops = Array.isArray(raw.extraStops)
    ? raw.extraStops
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 4)
    : [];

  const interests = Array.isArray(raw.interests)
    ? raw.interests.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const foodPreferences = Array.isArray(raw.foodPreferences)
    ? raw.foodPreferences.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const specialRequirements = String(raw.specialRequirements ?? "").trim();

  return {
    ok: true,
    data: {
      fromCity,
      destination,
      multiStop: Boolean(raw.multiStop) && extraStops.length > 0,
      extraStops: Boolean(raw.multiStop) ? extraStops : [],
      startDate,
      endDate,
      totalDays,
      nights,
      travellers,
      travellerType,
      budget,
      transport,
      pace,
      interests,
      accommodationPreference,
      foodPreferences,
      specialRequirements,
    },
  };
}
