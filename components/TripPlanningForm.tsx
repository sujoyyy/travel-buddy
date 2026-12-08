"use client";

import React, { useState } from "react";
import { ArrowRight, Calendar, Check, Loader2, MapPin, Plus, RefreshCw, Sparkles, Wallet, X } from "lucide-react";
import {
  AccommodationPreference,
  CompleteJourneyPlan,
  TransportMode,
  TravelPace,
  TravellerType,
} from "@/lib/planner/types";
import { Button } from "./ui/Button";
import AnimatedLoadingSkeleton from "./ui/animated-loading-skeleton";
import { JourneyResultView } from "./planner/JourneyResultView";

const INTEREST_OPTIONS = [
  "Heritage & Forts",
  "Local Food & Cafes",
  "Nature & Scenic Views",
  "Photography",
  "Spiritual & Wellness",
  "Adventure & Treks",
  "Artisan Markets",
  "Offbeat Villages",
];

const FOOD_OPTIONS = [
  "Local Street Food",
  "Regional Thalis",
  "Vegetarian",
  "Cafes & Bakeries",
  "Seafood / Non-Veg",
  "Fine Dining",
];

const TRAVELLER_TYPES: TravellerType[] = ["Solo", "Couple", "Family", "Friends"];
const PACE_OPTIONS: TravelPace[] = ["Relaxed", "Balanced", "Packed"];
const TRANSPORT_OPTIONS: TransportMode[] = [
  "Flight + Cab",
  "Train (IRCTC)",
  "Self-drive / Road Trip",
  "Volvo / Bus",
];
const ACCOMMODATION_OPTIONS: AccommodationPreference[] = [
  "Hostel / Budget",
  "Boutique Homestay",
  "3-Star Hotel",
  "4-Star / Resort",
  "Luxury Heritage",
];

const ORIGIN_SUGGESTIONS = [
  { label: "New Delhi", sub: "Delhi NCR" },
  { label: "Mumbai", sub: "Maharashtra" },
  { label: "Bengaluru", sub: "Karnataka" },
  { label: "Kolkata", sub: "West Bengal" },
  { label: "Chennai", sub: "Tamil Nadu" },
  { label: "Hyderabad", sub: "Telangana" },
  { label: "Pune", sub: "Maharashtra" },
  { label: "Ahmedabad", sub: "Gujarat" },
];

const DESTINATION_SUGGESTIONS = [
  { label: "Jaipur", sub: "Rajasthan" },
  { label: "Udaipur", sub: "Rajasthan" },
  { label: "Kolkata", sub: "West Bengal" },
  { label: "Darjeeling", sub: "West Bengal" },
  { label: "Leh & Ladakh", sub: "Ladakh" },
  { label: "South Goa", sub: "Goa" },
  { label: "Munnar & Alleppey", sub: "Kerala" },
  { label: "Rishikesh", sub: "Uttarakhand" },
  { label: "Manali", sub: "Himachal Pradesh" },
  { label: "Shillong", sub: "Meghalaya" },
];

const BUDGET_SUGGESTIONS = [
  { value: "15000", label: "₹15,000", sub: "Budget / Backpacking" },
  { value: "25000", label: "₹25,000", sub: "Standard Comfort" },
  { value: "35000", label: "₹35,000", sub: "Balanced Explorer" },
  { value: "60000", label: "₹60,000", sub: "Boutique / Premium" },
  { value: "100000", label: "₹1,00,000", sub: "Luxury Escape" },
];

function SuggestionDropdown({
  items,
  onSelect,
}: {
  items: Array<{ value?: string; label: string; sub: string }>;
  onSelect: (val: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div
      data-lenis-prevent
      className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl bg-white border border-border-warm shadow-md max-h-48 overflow-y-auto divide-y divide-border-warm/50"
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onSelect(item.value ?? item.label);
          }}
          className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-[#D8EFF0]/60 transition-colors cursor-pointer"
        >
          <span className="text-xs font-semibold text-navy">{item.label}</span>
          <span className="text-[11px] text-[#53727E]">{item.sub}</span>
        </button>
      ))}
    </div>
  );
}

export function TripPlanningForm({
  initialDestination = "",
}: {
  initialDestination?: string;
}) {
  const [fromCity, setFromCity] = useState("");
  const [destination, setDestination] = useState(initialDestination);
  const [multiStop, setMultiStop] = useState(false);
  const [extraStops, setExtraStops] = useState<string[]>([]);
  const [newStop, setNewStop] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travellers, setTravellers] = useState("");
  const [travellerType, setTravellerType] = useState<TravellerType | null>(null);
  const [budget, setBudget] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [foodPreferences, setFoodPreferences] = useState<string[]>([]);
  const [pace, setPace] = useState<TravelPace | null>(null);
  const [transport, setTransport] = useState<TransportMode | "">("");
  const [accommodationPreference, setAccommodationPreference] = useState<
    AccommodationPreference | ""
  >("");
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [activeField, setActiveField] = useState<"from" | "to" | "budget" | null>(
    null
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<CompleteJourneyPlan | null>(null);
  const [stageState, setStageState] = useState<{
    current: "route" | "discovery" | "itinerary" | "budget" | null;
    routeInfo?: string;
    weatherInfo?: string;
  }>({ current: null });

  const toggleItem = (
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const addStop = () => {
    const trimmed = newStop.trim();
    if (!trimmed) return;
    setExtraStops((prev) => [...prev, trimmed]);
    setNewStop("");
  };

  const submitPlan = async () => {
    if (!fromCity.trim() || !destination.trim()) {
      setError("Please enter both a starting location and a final destination.");
      return;
    }
    if (!startDate || !endDate || endDate < startDate) {
      setError("Please select a valid departure and return date range.");
      return;
    }
    if (!budget || Number(budget) < 1000) {
      setError("Please enter a total budget of at least ₹1,000.");
      return;
    }

    setError("");
    setLoading(true);
    setStageState({ current: "route" });

    try {
      const res = await fetch("/api/plan?stream=1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromCity,
          destination,
          multiStop,
          extraStops,
          startDate,
          endDate,
          travellers: Number(travellers) || 1,
          travellerType: travellerType ?? "Solo",
          budget: Number(budget),
          transport: transport || "Train (IRCTC)",
          pace: pace ?? "Balanced",
          interests,
          accommodationPreference: accommodationPreference || undefined,
          foodPreferences,
          specialRequirements,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Unable to generate journey.");
      }

      if (!res.body) {
        const data = (await res.json()) as CompleteJourneyPlan;
        setPlan(data);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          const evt = JSON.parse(trimmed) as {
            stage: string;
            data?: {
              routeLabel?: string;
              distanceKm?: number | null;
              durationText?: string;
              weather?: { summaryText?: string } | null;
            };
            plan?: CompleteJourneyPlan;
            error?: string;
          };

          if (evt.stage === "error") {
            throw new Error(evt.error || "Failed to generate travel plan.");
          }
          if (evt.stage === "route") {
            setStageState({
              current: "discovery",
              routeInfo: evt.data?.distanceKm
                ? `${evt.data.routeLabel} (~${evt.data.distanceKm} km · ${evt.data.durationText})`
                : evt.data?.routeLabel,
            });
          } else if (evt.stage === "discovery") {
            setStageState((prev) => ({
              ...prev,
              current: "itinerary",
              weatherInfo: evt.data?.weather?.summaryText ?? undefined,
            }));
          } else if (evt.stage === "itinerary") {
            setStageState((prev) => ({ ...prev, current: "budget" }));
          } else if (evt.stage === "complete" && evt.plan) {
            setPlan(evt.plan);
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate travel plan."
      );
    } finally {
      setLoading(false);
      setStageState({ current: null });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPlan();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-border-warm shadow-xs">
        <div className="h-1.5 w-full rounded-t-2xl bg-gradient-to-r from-[#124E66] via-[#2596A6] to-[#F4A261]" />
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-red-700">
              <span>{error}</span>
              <button
                type="button"
                onClick={submitPlan}
                disabled={loading}
                className="inline-flex items-center gap-1 font-semibold underline hover:text-red-900 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0 lg:divide-x lg:divide-border-warm">
            {/* Left Column: Route, Dates, Budget & Mode */}
            <div className="space-y-5 lg:pr-6">
              {/* Route */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-sm font-semibold text-navy inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#2596A6]" />
                Route
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#53727E] hover:text-navy cursor-pointer">
                <input
                  type="checkbox"
                  checked={multiStop}
                  onChange={(e) => setMultiStop(e.target.checked)}
                  className="rounded border-border-warm text-navy focus:ring-navy"
                />
                Multi-city route
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-xs font-medium text-[#53727E] mb-1.5">
                  Starting location
                </label>
                <input
                  type="text"
                  value={fromCity}
                  onFocus={() => setActiveField("from")}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="e.g., Bengaluru, New Delhi, Kolkata"
                  className="w-full rounded-lg border border-border-warm bg-white px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-navy"
                />
                {activeField === "from" && (
                  <SuggestionDropdown
                    items={ORIGIN_SUGGESTIONS.filter((s) =>
                      s.label.toLowerCase().includes(fromCity.trim().toLowerCase())
                    )}
                    onSelect={(val) => {
                      setFromCity(val);
                      setActiveField(null);
                    }}
                  />
                )}
              </div>

              <div className="relative">
                <label className="block text-xs font-medium text-[#53727E] mb-1.5">
                  Final destination
                </label>
                <input
                  type="text"
                  value={destination}
                  onFocus={() => setActiveField("to")}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g., Kolkata, Jaipur, Darjeeling"
                  className="w-full rounded-lg border border-border-warm bg-white px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-navy"
                />
                {activeField === "to" && (
                  <SuggestionDropdown
                    items={DESTINATION_SUGGESTIONS.filter((s) =>
                      s.label
                        .toLowerCase()
                        .includes(destination.trim().toLowerCase())
                    )}
                    onSelect={(val) => {
                      setDestination(val);
                      setActiveField(null);
                    }}
                  />
                )}
              </div>
            </div>

            {multiStop && (
              <div className="rounded-xl bg-[#F4F9F9] border border-border-warm p-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {extraStops.map((stop, idx) => (
                    <span
                      key={`${stop}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-border-warm text-xs font-medium text-navy"
                    >
                      {stop}
                      <button
                        type="button"
                        onClick={() =>
                          setExtraStops((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label={`Remove ${stop}`}
                        className="text-[#53727E] hover:text-navy cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newStop}
                    onChange={(e) => setNewStop(e.target.value)}
                    placeholder="Add intermediate city (e.g., Udaipur)"
                    className="flex-1 rounded-lg border border-border-warm bg-white px-3 py-2 text-xs sm:text-sm text-navy focus:outline-none focus:border-navy"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addStop}>
                    <Plus className="w-3.5 h-3.5" /> Add
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Dates, Travellers & Group */}
          <div className="space-y-3.5 pt-4 border-t border-border-warm">
            <h2 className="font-heading text-sm font-semibold text-navy inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#2596A6]" />
              Dates &amp; travellers
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Departure date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Return date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Number of travellers
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  placeholder="e.g., 2"
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1.5">
                  Traveller type
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TRAVELLER_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setTravellerType(type)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        travellerType === type
                          ? "bg-navy text-white border-navy"
                          : "bg-white text-[#53727E] border-border-warm hover:text-navy"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1.5">
                  Travel pace
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PACE_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPace(p)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        pace === p
                          ? "bg-navy text-white border-navy"
                          : "bg-white text-[#53727E] border-border-warm hover:text-navy"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Budget, Transport & Stay */}
          <div className="space-y-3.5 pt-4 border-t border-border-warm">
            <h2 className="font-heading text-sm font-semibold text-navy inline-flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-[#2596A6]" />
              Budget, stay &amp; travel mode
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Total Budget (INR)
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={budget}
                  onFocus={() => setActiveField("budget")}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g., 35000"
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                />
                {activeField === "budget" && (
                  <SuggestionDropdown
                    items={BUDGET_SUGGESTIONS}
                    onSelect={(val) => {
                      setBudget(val);
                      setActiveField(null);
                    }}
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Preferred travel mode
                </label>
                <select
                  value={transport}
                  onChange={(e) =>
                    setTransport(e.target.value as TransportMode | "")
                  }
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                >
                  <option value="" disabled>
                    Select travel mode
                  </option>
                  {TRANSPORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1 whitespace-nowrap">
                  Accommodation
                </label>
                <select
                  value={accommodationPreference}
                  onChange={(e) =>
                    setAccommodationPreference(
                      e.target.value as AccommodationPreference | ""
                    )
                  }
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                >
                  <option value="" disabled>
                    Select stay style
                  </option>
                  {ACCOMMODATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            </div>
            </div>

            {/* Right Column: Interests, Food, Special Requirements & Submit */}
            <div className="space-y-5 lg:pl-6 flex flex-col justify-between">
              {/* Interests & Food */}
              <div className="space-y-4">
                <h2 className="font-heading text-sm font-semibold text-navy inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#F4A261]" />
                  Interests &amp; preferences
                </h2>
                <div className="space-y-3.5">
                  <div>
                    <p className="text-xs font-medium text-[#53727E] mb-1.5">
                      Activities &amp; interests
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {INTEREST_OPTIONS.map((item) => {
                        const selected = interests.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleItem(item, setInterests)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#D8EFF0] text-navy border-navy/25"
                                : "bg-white text-[#53727E] border-border-warm hover:text-navy"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#53727E] mb-1.5">
                      Food preferences
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {FOOD_OPTIONS.map((item) => {
                        const selected = foodPreferences.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleItem(item, setFoodPreferences)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#D8EFF0] text-navy border-navy/25"
                                : "bg-white text-[#53727E] border-border-warm hover:text-navy"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#53727E] mb-1">
                      Special requirements (optional)
                    </label>
                    <input
                      type="text"
                      value={specialRequirements}
                      onChange={(e) => setSpecialRequirements(e.target.value)}
                      placeholder="e.g., Minimal walking, wheelchair access, late arrival"
                      className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-warm">
                <div className="text-xs text-[#53727E]">
                  {fromCity || destination ? (
                    <span className="font-medium text-navy capitalize">
                      {fromCity || "Origin"} → {destination || "Destination"}
                      {budget ? ` · ₹${Number(budget).toLocaleString("en-IN")}` : ""}
                    </span>
                  ) : (
                    <span>Fill in your route to build a connected journey.</span>
                  )}
                </div>
                <Button type="submit" variant="primary" size="md" disabled={loading}>
                  {loading ? "Building connected journey..." : "Generate itinerary"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {loading && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-border-warm p-5 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {(
                [
                  { id: "route", label: "1. Route" },
                  { id: "discovery", label: "2. Places & Weather" },
                  { id: "itinerary", label: "3. AI Itinerary" },
                  { id: "budget", label: "4. Budget" },
                ] as const
              ).map((step, idx) => {
                const order = ["route", "discovery", "itinerary", "budget"];
                const currentIdx = stageState.current
                  ? order.indexOf(stageState.current)
                  : 0;
                const done = idx < currentIdx;
                const active = idx === currentIdx;
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 border ${
                      done
                        ? "bg-[#D8EFF0]/60 border-navy/20 text-navy font-medium"
                        : active
                          ? "bg-[#F4F9F9] border-navy text-navy font-semibold"
                          : "bg-white border-border-warm text-[#53727E]"
                    }`}
                  >
                    {done ? (
                      <Check className="w-3.5 h-3.5 text-[#176B57] shrink-0" />
                    ) : active ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2596A6] shrink-0" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-border-warm shrink-0" />
                    )}
                    <span className="truncate">{step.label}</span>
                  </div>
                );
              })}
            </div>

            {(stageState.routeInfo || stageState.weatherInfo) && (
              <div className="text-xs text-[#53727E] flex flex-wrap gap-x-4 gap-y-1 pt-1">
                {stageState.routeInfo && (
                  <span>
                    <strong className="text-navy">Route:</strong>{" "}
                    {stageState.routeInfo}
                  </span>
                )}
                {stageState.weatherInfo && (
                  <span>
                    <strong className="text-navy">Weather:</strong>{" "}
                    {stageState.weatherInfo}
                  </span>
                )}
              </div>
            )}
          </div>
          <AnimatedLoadingSkeleton variant="itinerary" />
        </div>
      )}

      {plan && !loading && (
        <JourneyResultView
          plan={plan}
          onRetry={submitPlan}
          retrying={loading}
        />
      )}
    </div>
  );
}
