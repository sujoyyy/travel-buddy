"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { getTripById } from "@/lib/mock-data/getTrip";
import { ItineraryTimeline } from "@/components/ItineraryTimeline";

export default function TripItineraryPage() {
  const params = useParams<{ id: string }>();
  const trip = getTripById(params.id);
  const [selectedDay, setSelectedDay] = useState<number | "all">("all");

  if (!trip) return null;

  const visibleDays =
    selectedDay === "all"
      ? trip.itinerary
      : trip.itinerary.filter((d) => d.day === selectedDay);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-navy">
            Daily Itinerary
          </h2>
          <p className="text-sm text-[#53727E]">
            Filter by day or view your full chronological schedule.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedDay("all")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
              selectedDay === "all"
                ? "bg-navy text-white"
                : "bg-white border border-border-warm text-[#53727E]"
            }`}
          >
            All Days
          </button>
          {trip.itinerary.map((d) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setSelectedDay(d.day)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                selectedDay === d.day
                  ? "bg-forest text-white"
                  : "bg-white border border-border-warm text-[#53727E]"
              }`}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      </div>

      <ItineraryTimeline days={visibleDays} />
    </div>
  );
}
