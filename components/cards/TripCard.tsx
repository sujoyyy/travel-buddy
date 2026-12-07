import React from "react";
import Link from "next/link";
import { Trip } from "@/lib/types";
import { CalendarIcon, UsersIcon, ArrowRightIcon } from "../icons";
import { AnimatedBorder } from "../ui/animated-border";

interface TripCardProps {
  trip: Trip;
}

const statusStyles: Record<Trip["status"], string> = {
  Upcoming: "bg-forest-tint text-forest",
  Planning: "bg-sand text-navy",
  Completed: "bg-cream text-[#53727E] border border-border-warm",
};

export function TripCard({ trip }: TripCardProps) {
  const spentPct = Math.min(
    100,
    Math.round((trip.spentBudget / trip.totalBudget) * 100)
  );

  return (
    <AnimatedBorder
      className="rounded-xl h-full"
      contentClassName="flex flex-col overflow-hidden"
    >
      <div className="relative h-40 bg-sand overflow-hidden">
        <img
          src={trip.coverImage}
          alt={trip.title}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-medium ${statusStyles[trip.status]}`}
        >
          {trip.status}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-heading font-semibold text-navy text-base">
              {trip.title}
            </h3>
            <p className="text-xs text-[#53727E] mt-0.5">
              {trip.fromCity} → {trip.destination}
            </p>
          </div>
          <span className="text-xs font-medium text-navy bg-cream px-2 py-1 rounded-lg border border-border-warm">
            {trip.daysCount}D
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#53727E] mt-3">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="w-3.5 h-3.5 text-forest" />
            {trip.startDate}
          </span>
          <span className="inline-flex items-center gap-1">
            <UsersIcon className="w-3.5 h-3.5 text-forest" />
            {trip.travellers} ({trip.travellerType})
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#53727E]">Budget tracked</span>
            <span className="font-medium text-navy">
              ₹{trip.spentBudget.toLocaleString("en-IN")} / ₹
              {trip.totalBudget.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-sm bg-sand overflow-hidden">
            <div
              className="h-full rounded-sm bg-forest transition-all"
              style={{ width: `${spentPct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-border-warm/70 flex items-center justify-between">
          <Link
            href={`/trips/${trip.id}/itinerary`}
            className="text-xs font-medium text-[#53727E] hover:text-navy"
          >
            View itinerary
          </Link>
          <Link
            href={`/trips/${trip.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-forest-light"
          >
            Open workspace <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </AnimatedBorder>
  );
}
