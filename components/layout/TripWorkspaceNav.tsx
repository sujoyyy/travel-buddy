"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trip } from "@/lib/types";
import {
  CalendarIcon,
  CheckSquareIcon,
  HomeIcon,
  MapIcon,
  MessageSquareIcon,
  UsersIcon,
  WalletIcon,
} from "../icons";

interface TripWorkspaceNavProps {
  trip: Trip;
}

export function TripWorkspaceNav({ trip }: TripWorkspaceNavProps) {
  const pathname = usePathname();
  const base = `/trips/${trip.id}`;

  const tabs = [
    { label: "Overview", href: base, icon: HomeIcon },
    { label: "Itinerary", href: `${base}/itinerary`, icon: CalendarIcon },
    { label: "Map", href: `${base}/map`, icon: MapIcon },
    { label: "Budget", href: `${base}/budget`, icon: WalletIcon },
    { label: "Checklist", href: `${base}/checklist`, icon: CheckSquareIcon },
    { label: "AI Guide", href: `${base}/guide`, icon: MessageSquareIcon },
  ];

  return (
    <div className="mb-6 space-y-4">
      {/* Trip Banner */}
      <div className="rounded-2xl bg-white border border-border-warm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#53727E]">
            <Link href="/trips" className="hover:text-navy">
              My Plans
            </Link>
            <span>/</span>
            <span className="text-forest font-medium">{trip.destination}</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-navy mt-1">
            {trip.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#53727E] mt-2">
            <span>
              {trip.fromCity} → {trip.destination}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarIcon className="w-4 h-4 text-forest" />
              {trip.startDate} to {trip.endDate} ({trip.daysCount} days)
            </span>
            <span className="inline-flex items-center gap-1">
              <UsersIcon className="w-4 h-4 text-forest" />
              {trip.travellers} {trip.travellerType}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-forest-tint text-forest">
            {trip.status}
          </span>
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-sand text-navy">
            {trip.pace} Pace
          </span>
        </div>
      </div>

      {/* Workspace Tabs */}
      <nav
        aria-label="Trip workspace"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border-warm"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                active
                  ? "border-forest text-forest bg-white"
                  : "border-transparent text-[#53727E] hover:text-navy hover:bg-white/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
