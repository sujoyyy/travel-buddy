export type DestinationCategory =
  | "Mountains"
  | "Beaches"
  | "Heritage"
  | "Spiritual"
  | "Backwaters"
  | "Wildlife"
  | "Offbeat";

export interface Attraction {
  id: string;
  name: string;
  category: string;
  duration: string;
  entryFee: string;
  description: string;
  image: string;
  bestTime: string;
  location: string;
}

export interface Destination {
  slug: string;
  name: string;
  state: string;
  region: string;
  country: string;
  category: DestinationCategory;
  tagline: string;
  overview: string;
  image: string;
  gallery: string[];
  bestTime: string;
  idealDuration: string;
  estimatedBudget: {
    budget: string;
    midRange: string;
    luxury: string;
  };
  isPopular?: boolean;
  isTrending?: boolean;
  isHiddenGem?: boolean;
  highlights: string[];
  attractions: Attraction[];
  foodRecommendations: {
    name: string;
    type: string;
    description: string;
    whereToTry: string;
  }[];
  travelTips: string[];
}

export interface ItineraryActivity {
  id: string;
  time: string;
  title: string;
  category: "Sightseeing" | "Food" | "Transit" | "Stay" | "Experience";
  location: string;
  duration: string;
  cost: number;
  notes: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  title: string;
  summary: string;
  activities: ItineraryActivity[];
}

export interface BudgetExpense {
  id: string;
  title: string;
  category: "Stay" | "Transport" | "Food" | "Activities" | "Shopping";
  amount: number;
  date: string;
  paidBy: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  category: "Documents" | "Packing" | "Bookings" | "Health & Essentials";
  completed: boolean;
}

export interface MapMarker {
  id: string;
  name: string;
  type: "Attraction" | "Food" | "Stay" | "Transit";
  day: number;
  x: number; // Percentage 0-100 on interactive canvas
  y: number; // Percentage 0-100 on interactive canvas
  description: string;
  timing: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestions?: string[];
}

export interface Trip {
  id: string;
  title: string;
  destination: string;
  destinationSlug: string;
  fromCity: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  travellers: number;
  travellerType: "Solo" | "Couple" | "Family" | "Friends";
  status: "Upcoming" | "Planning" | "Completed";
  coverImage: string;
  totalBudget: number;
  spentBudget: number;
  pace: "Relaxed" | "Balanced" | "Fast-paced";
  transport: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  expenses: BudgetExpense[];
  checklist: ChecklistItem[];
  markers: MapMarker[];
  guideHistory: ChatMessage[];
}

export interface SavedPlace {
  id: string;
  name: string;
  destination: string;
  destinationSlug: string;
  type: "Destination" | "Attraction" | "Stay" | "Cafe";
  image: string;
  note: string;
  savedAt: string;
}
