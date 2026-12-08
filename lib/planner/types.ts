export type TravellerType = "Solo" | "Couple" | "Family" | "Friends";
export type TravelPace = "Relaxed" | "Balanced" | "Packed";
export type TransportMode =
  | "Flight + Cab"
  | "Train (IRCTC)"
  | "Self-drive / Road Trip"
  | "Volvo / Bus";
export type AccommodationPreference =
  | "Hostel / Budget"
  | "Boutique Homestay"
  | "3-Star Hotel"
  | "4-Star / Resort"
  | "Luxury Heritage";

export interface TripPlanInput {
  fromCity: string;
  destination: string;
  multiStop: boolean;
  extraStops: string[];
  startDate: string;
  endDate: string;
  totalDays: number;
  nights: number;
  travellers: number;
  travellerType: TravellerType;
  budget: number;
  transport: TransportMode;
  pace: TravelPace;
  interests: string[];
  accommodationPreference: AccommodationPreference;
  foodPreferences: string[];
  specialRequirements: string;
}

export interface DataSourceStatus {
  placesConfigured: boolean;
  routesConfigured: boolean;
  geocodingSource: "Google Places" | "OpenStreetMap Nominatim";
  routingSource: "Google Routes API" | "OSRM / Distance Matrix Estimate";
  notice: string;
}

export interface JourneySegment {
  from: string;
  to: string;
  mode: string;
  distanceKm: number | null;
  durationText: string;
  estimatedCostInr: number;
  notes: string;
  directionsUrl: string;
  isEstimated: true;
}

export interface OutboundJourney extends JourneySegment {
  departureHub: string;
  arrivalHub: string;
  arrivalTransfer: string;
  enRouteStops: Array<{
    name: string;
    reason: string;
    distanceFromOriginKm: number | null;
    lat: number | null;
    lng: number | null;
    directionsUrl: string;
  }>;
}

export interface ReturnJourney extends JourneySegment {
  departurePoint: string;
  arrivalPoint: string;
  transferNote: string;
}

export interface HotelRecommendation {
  id: string;
  name: string;
  areaOrAddress: string;
  category: string;
  estimatedNightlyInr: number;
  nights: number;
  distanceFromAttractions: string;
  rating: number | null;
  ratingNote: string;
  matchReason: string;
  lat: number | null;
  lng: number | null;
  imageUrl?: string | null;
  infoUrl: string;
  isVerifiedPlace: boolean;
}

export interface ItineraryStop {
  id: string;
  timeSlot: "Morning" | "Midday" | "Afternoon" | "Evening" | "Night";
  suggestedTime: string;
  name: string;
  type: "Attraction" | "Food" | "Transit" | "Stay" | "Experience" | "En-route Stop";
  description: string;
  addressOrArea: string;
  visitDuration: string;
  distanceFromPrevious: string;
  travelTimeFromPrevious: string;
  recommendedTransport: string;
  openingHours: string | null;
  entryFeeInr: number;
  entryFeeNote: string;
  directionsUrl: string;
  lat: number | null;
  lng: number | null;
  imageUrl?: string | null;
  isVerifiedPlace: boolean;
}

export interface PlannedDay {
  day: number;
  date: string;
  title: string;
  areaFocus: string;
  summary: string;
  stops: ItineraryStop[];
}

export interface BudgetCategoryItem {
  category:
    | "Outbound transport"
    | "Return transport"
    | "Accommodation"
    | "Local transportation"
    | "Food and dining"
    | "Attraction entry fees"
    | "Activities and experiences"
    | "Miscellaneous"
    | "Contingency";
  amountInr: number;
  perPersonInr: number;
  basis: string;
  isEstimate: true;
}

export interface BudgetBreakdown {
  items: BudgetCategoryItem[];
  totalCostInr: number;
  costPerPersonInr: number;
  userBudgetInr: number;
  differenceInr: number;
  withinBudget: boolean;
  overBudgetReasons: string[];
  overBudgetAlternatives: string[];
}

export interface JourneyMapPoint {
  id: string;
  label: string;
  type: "Origin" | "Stay" | "Attraction" | "Food" | "Transit" | "En-route";
  day: number;
  lat: number;
  lng: number;
  description: string;
  addressOrArea: string;
  timing: string;
  directionsUrl: string;
}

export interface CompleteJourneyPlan {
  id: string;
  summary: {
    fromCity: string;
    destination: string;
    extraStops: string[];
    routeLabel: string;
    startDate: string;
    endDate: string;
    totalDays: number;
    nights: number;
    travellers: number;
    travellerType: TravellerType;
    pace: TravelPace;
    transport: TransportMode;
    accommodationPreference: AccommodationPreference;
    foodPreferences: string[];
    specialRequirements: string;
    overview: string;
  };
  dataSources: DataSourceStatus;
  outbound: OutboundJourney;
  accommodations: HotelRecommendation[];
  days: PlannedDay[];
  returnJourney: ReturnJourney;
  budget: BudgetBreakdown;
  mapPoints: JourneyMapPoint[];
  routePolyline: Array<[number, number]>;
  realismWarnings: string[];
  weather?: {
    summaryText: string;
    minTempC: number;
    maxTempC: number;
    isForecast: boolean;
  } | null;
  metrics?: {
    totalMs: number;
    routeMs: number;
    discoveryMs: number;
    geminiMs: number;
    thumbnailsMs: number;
    cacheHits: number;
    cacheMisses: number;
    externalApiCalls: number;
    retries: number;
    modelUsed: string;
    tokenUsage: {
      promptTokens: number;
      candidateTokens: number;
      totalTokens: number;
    } | null;
  };
}
