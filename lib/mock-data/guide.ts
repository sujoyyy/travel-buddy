import { ChatMessage, SavedPlace } from "../types";

export const SAVED_PLACES: SavedPlace[] = [
  {
    id: "sp-1",
    name: "Hampi",
    destination: "Karnataka",
    destinationSlug: "hampi",
    type: "Destination",
    image:
      "https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=900&q=80",
    note: "Plan a 3-day winter bicycle trip from Bengaluru.",
    savedAt: "2 days ago",
  },
  {
    id: "sp-2",
    name: "Ziro Valley",
    destination: "Arunachal Pradesh",
    destinationSlug: "ziro-valley",
    type: "Destination",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
    note: "Check ILP requirements and pine homestays for October.",
    savedAt: "1 week ago",
  },
  {
    id: "sp-3",
    name: "Ambrai Ghat",
    destination: "Udaipur, Rajasthan",
    destinationSlug: "udaipur",
    type: "Attraction",
    image:
      "https://images.unsplash.com/photo-1585135497273-1a86b09fe70e?auto=format&fit=crop&w=900&q=80",
    note: "Best spot for Lake Pichola twilight photos.",
    savedAt: "2 weeks ago",
  },
  {
    id: "sp-4",
    name: "Little Buddha Cafe",
    destination: "Rishikesh, Uttarakhand",
    destinationSlug: "rishikesh",
    type: "Cafe",
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80",
    note: "Treehouse river-view seating near Laxman Jhula.",
    savedAt: "3 weeks ago",
  },
  {
    id: "sp-5",
    name: "Pangong Tso",
    destination: "Leh & Ladakh",
    destinationSlug: "leh-ladakh",
    type: "Attraction",
    image:
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=80",
    note: "Summer 2027 bucket list — 7 day acclimatized route.",
    savedAt: "1 month ago",
  },
];

export const INITIAL_GUIDE_MESSAGES: ChatMessage[] = [
  {
    id: "gm-1",
    role: "assistant",
    content:
      "Welcome back, Aarav! I'm your TravelBuddy AI Guide. Whether you're comparing winter getaways in Rajasthan, checking Inner Line Permits for the Northeast, or building a realistic train + cab budget in INR, ask away.",
    timestamp: "Just now",
    suggestions: [
      "Best 4-day winter trip under ₹15,000 from Delhi",
      "Compare South Goa vs Gokarna for a quiet week",
      "Packing checklist for Leh-Ladakh in June",
      "Weekend train getaways from Bengaluru",
    ],
  },
];

export const DEFAULT_USER_PROFILE = {
  name: "Aarav Mehta",
  email: "aarav.mehta@example.in",
  homeCity: "New Delhi",
  phone: "+91 98102 44190",
  currency: "INR (₹)",
  travelStyle: "Balanced Explorer",
  preferredTransport: "Trains & Boutique Cabs",
  dietaryPreference: "Vegetarian-friendly",
  interests: ["Heritage & Forts", "Local Street Food", "Scenic Trains", "Hidden Gems"],
};
