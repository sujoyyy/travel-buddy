"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  IndianRupee,
  Landmark,
  Navigation,
  Plane,
  RefreshCw,
  Sparkles,
  Train,
  Users,
  Utensils,
} from "lucide-react";
import { CompleteJourneyPlan, ItineraryStop } from "@/lib/planner/types";
import { Button } from "@/components/ui/Button";
import { JourneyMap } from "./JourneyMap";

interface JourneyResultViewProps {
  plan: CompleteJourneyPlan;
  onRetry: () => void;
  retrying?: boolean;
}

function StopIcon({ type }: { type: ItineraryStop["type"] }) {
  switch (type) {
    case "Food":
      return <Utensils className="w-4 h-4 text-[#F4A261]" />;
    case "Transit":
    case "En-route Stop":
      return <Train className="w-4 h-4 text-[#2596A6]" />;
    case "Experience":
      return <Sparkles className="w-4 h-4 text-[#176B57]" />;
    case "Stay":
      return <Building2 className="w-4 h-4 text-navy" />;
    default:
      return <Landmark className="w-4 h-4 text-navy" />;
  }
}

function StopThumbnail({
  stop,
  destination,
}: {
  stop: ItineraryStop;
  destination: string;
}) {
  const [src, setSrc] = useState<string | null>(stop.imageUrl ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setSrc(stop.imageUrl ?? null);
    setImgFailed(false);
    if (stop.imageUrl) return;

    let cancelled = false;
    const clean = stop.name.split("(")[0].split("&")[0].trim();
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      `${clean} ${destination}`
    )}&gsrlimit=1&prop=pageimages&pithumbsize=240&format=json&origin=*`;

    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const pages = d?.query?.pages ? Object.values(d.query.pages) as Array<{ thumbnail?: { source?: string } }> : [];
        const thumb = pages[0]?.thumbnail?.source ?? null;
        if (thumb) setSrc(thumb);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [stop.imageUrl, stop.name, destination]);

  if (src && !imgFailed) {
    return (
      <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#D8EFF0] border border-border-warm shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={stop.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-xl bg-[#D8EFF0]/70 border border-border-warm flex items-center justify-center shrink-0">
      <StopIcon type={stop.type} />
    </div>
  );
}

function HotelPhoto({
  name,
  destination,
  imageUrl,
}: {
  name: string;
  destination: string;
  imageUrl?: string | null;
}) {
  const [src, setSrc] = useState<string | null>(imageUrl ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(imageUrl ?? null);
    setFailed(false);
    if (imageUrl) return;

    let cancelled = false;
    const clean = name.split("(")[0].trim();
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      `${clean} ${destination}`
    )}&gsrlimit=1&prop=pageimages&pithumbsize=480&format=json&origin=*`;

    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const pages = d?.query?.pages
          ? (Object.values(d.query.pages) as Array<{ thumbnail?: { source?: string } }>)
          : [];
        const thumb = pages[0]?.thumbnail?.source ?? null;
        if (thumb) setSrc(thumb);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [imageUrl, name, destination]);

  if (src && !failed) {
    return (
      <div className="h-32 w-full overflow-hidden bg-[#D8EFF0]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={name}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="h-24 w-full bg-[#F4F9F9] border-b border-border-warm flex items-center justify-center text-[#53727E]">
      <Building2 className="w-6 h-6 text-[#2596A6]" />
    </div>
  );
}

export function JourneyResultView({
  plan,
  onRetry,
  retrying = false,
}: JourneyResultViewProps) {
  const [selectedPointId, setSelectedPointId] = useState<string | null>(
    plan.mapPoints[0]?.id ?? null
  );
  const [expandedStopId, setExpandedStopId] = useState<string | null>(null);
  const [budgetView, setBudgetView] = useState<"top" | "all">("top");

  const {
    summary,
    dataSources,
    outbound,
    accommodations,
    days,
    returnJourney,
    budget,
  } = plan;

  const TransportIcon = summary.transport === "Flight + Cab" ? Plane : Train;

  return (
    <div className="space-y-6">
      {/* 1. Simplified Journey Summary Card */}
      <section className="rounded-2xl bg-white border border-border-warm p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-navy capitalize tracking-tight">
              {summary.routeLabel}
            </h2>
            <p className="text-xs sm:text-sm text-[#53727E] mt-1">
              {summary.startDate} → {summary.endDate} · {summary.totalDays}D /{" "}
              {summary.nights}N · {summary.travellers} {summary.travellerType} ·{" "}
              {summary.transport} ·{" "}
              <span className="font-semibold text-navy">
                Est. ₹{budget.totalCostInr.toLocaleString("en-IN")}
              </span>
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={retrying}
            className="shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`}
            />
            {retrying ? "Updating..." : "Regenerate"}
          </Button>
        </div>

        {(plan.realismWarnings.length > 0 || outbound.enRouteStops.length > 0) && (
          <div className="pt-2.5 border-t border-border-warm/60 flex flex-wrap items-center justify-between gap-2 text-xs text-[#53727E]">
            {plan.realismWarnings.length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                {plan.realismWarnings[0]}
              </span>
            )}
            {outbound.enRouteStops.length > 0 && (
              <span>
                <strong className="text-navy">En-route:</strong>{" "}
                {outbound.enRouteStops.map((s) => s.name).join(" · ")}
              </span>
            )}
          </div>
        )}
      </section>

      {/* 3. Interactive Timeline + Synchronized Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Scannable Timeline */}
        <div className="lg:col-span-7 space-y-5">
          {/* Connected Days */}
          <div className="space-y-4">
            {days.map((day) => (
              <div
                key={day.day}
                className="rounded-2xl bg-white border border-border-warm overflow-hidden"
              >
                {/* Day Header */}
                <div className="px-5 py-3.5 bg-[#F4F9F9] border-b border-border-warm flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-navy text-white text-xs font-semibold">
                      Day {day.day}
                    </span>
                    <h3 className="font-heading font-bold text-navy text-sm sm:text-base">
                      {day.title}
                    </h3>
                  </div>
                  <span className="text-xs text-[#53727E]">
                    {day.date} · {day.areaFocus}
                  </span>
                </div>

                {/* Connected Vertical Stops */}
                <div className="p-4 sm:p-5 relative pl-9 space-y-2.5 before:content-[''] before:absolute before:left-[22px] before:top-7 before:bottom-7 before:w-px before:bg-border-warm">
                  {day.stops.map((stop) => {
                    const isExpanded = expandedStopId === stop.id;
                    const isSelected = selectedPointId === stop.id;

                    return (
                      <div key={stop.id} className="relative">
                        <span
                          className={`absolute -left-6 top-3.5 w-3 h-3 rounded-full border-2 border-white ${
                            isSelected ? "bg-[#F4A261] scale-125" : "bg-[#176B57]"
                          } transition-transform`}
                        />

                        <div
                          className={`rounded-xl border transition-colors ${
                            isSelected
                              ? "border-navy bg-[#F4F9F9]/70"
                              : "border-border-warm/80 bg-white hover:border-navy/30"
                          }`}
                        >
                          {/* Compact Scannable Row */}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPointId(stop.id);
                              setExpandedStopId(isExpanded ? null : stop.id);
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-[11px] font-semibold text-[#176B57] w-14 shrink-0">
                                {stop.suggestedTime}
                              </span>
                              <StopThumbnail stop={stop} destination={summary.destination} />
                              <div className="min-w-0">
                                <p className="font-heading font-semibold text-navy text-sm truncate">
                                  {stop.name}
                                </p>
                                <p className="text-xs text-[#53727E] truncate">
                                  {stop.description}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 text-[11px] text-[#53727E]">
                              <span className="hidden sm:inline px-2 py-0.5 rounded bg-[#F4F9F9] border border-border-warm">
                                {stop.visitDuration}
                              </span>
                              <span className="font-semibold text-navy">
                                {stop.entryFeeInr === 0
                                  ? "Free"
                                  : `₹${stop.entryFeeInr}`}
                              </span>
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-[#53727E]" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-[#53727E]" />
                              )}
                            </div>
                          </button>

                          {/* Expandable Details */}
                          {isExpanded && (
                            <div className="px-3.5 pb-3 pt-2 border-t border-border-warm/60 text-xs text-[#53727E] space-y-1.5">
                              <div className="flex flex-wrap gap-x-4 gap-y-1">
                                <span className="inline-flex items-center gap-1">
                                  <Navigation className="w-3.5 h-3.5 text-[#176B57]" />
                                  {stop.distanceFromPrevious} ·{" "}
                                  {stop.travelTimeFromPrevious} (
                                  {stop.recommendedTransport})
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-[#176B57]" />
                                  {stop.openingHours ?? "Hours: Check Maps"}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate">
                                  {stop.addressOrArea}
                                </span>
                                <a
                                  href={stop.directionsUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-navy hover:underline shrink-0"
                                >
                                  Directions <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Recommended Stays */}
          <div className="rounded-2xl bg-white border border-border-warm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-navy text-base">
                Recommended Stays
              </h3>
              <span className="text-xs text-[#53727E]">
                {summary.accommodationPreference}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {accommodations.map((hotel) => (
                <div
                  key={hotel.id}
                  onClick={() => setSelectedPointId(hotel.id)}
                  className={`rounded-xl border overflow-hidden cursor-pointer transition-colors flex flex-col ${
                    selectedPointId === hotel.id
                      ? "border-navy bg-[#F4F9F9]"
                      : "border-border-warm hover:border-navy/40"
                  }`}
                >
                  <HotelPhoto
                    name={hotel.name}
                    destination={summary.destination}
                    imageUrl={hotel.imageUrl}
                  />
                  <div className="p-3.5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-heading font-semibold text-navy text-sm">
                        {hotel.name}
                      </h4>
                      <span className="text-xs font-bold text-[#176B57] shrink-0">
                        ~₹{hotel.estimatedNightlyInr.toLocaleString("en-IN")}/nt
                      </span>
                    </div>
                    <p className="text-xs text-[#53727E] mt-0.5 truncate">
                      {hotel.areaOrAddress}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-auto pt-2.5 border-t border-border-warm/60 text-[11px]">
                      <span className="text-[#53727E]">{hotel.ratingNote}</span>
                      <a
                        href={hotel.infoUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="font-semibold text-navy hover:underline inline-flex items-center gap-1"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Sticky Synchronized Map */}
        <div className="lg:col-span-5 lg:sticky lg:top-6">
          <JourneyMap
            points={plan.mapPoints}
            routePolyline={plan.routePolyline}
            selectedPointId={selectedPointId}
            onSelectPoint={setSelectedPointId}
          />
        </div>
      </div>

      {/* 4. Distribution-Style Budget Breakdown Card */}
      <section className="rounded-2xl bg-white border border-border-warm p-5 sm:p-6 space-y-5">
        {/* Top Row: Title + Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-xl font-normal text-navy">
              Estimated Budget
            </h3>
            <p className="text-xs text-[#53727E]">
              ₹{budget.costPerPersonInr.toLocaleString("en-IN")} / person ·{" "}
              {summary.nights} nights · {summary.travellers} travellers
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-border-warm bg-[#F4F9F9] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setBudgetView("top")}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                budgetView === "top"
                  ? "bg-navy text-white"
                  : "text-[#53727E] hover:text-navy"
              }`}
            >
              Top 4
            </button>
            <button
              type="button"
              onClick={() => setBudgetView("all")}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                budgetView === "all"
                  ? "bg-navy text-white"
                  : "text-[#53727E] hover:text-navy"
              }`}
            >
              All ({budget.items.length})
            </button>
          </div>
        </div>

        {/* Big Total + Variance Pill */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-heading text-3xl sm:text-4xl font-normal text-navy tabular-nums">
              ₹{budget.totalCostInr.toLocaleString("en-IN")}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium ${
                budget.withinBudget
                  ? "bg-[#D8EFF0] text-[#176B57]"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {budget.withinBudget
                ? `₹${budget.differenceInr.toLocaleString("en-IN")} under budget`
                : `+₹${Math.abs(budget.differenceInr).toLocaleString("en-IN")} over budget`}
            </span>
          </div>

          {/* Segmented Horizontal Distribution Bar */}
          {(() => {
            const palette = [
              "#124E66",
              "#2596A6",
              "#176B57",
              "#F4A261",
              "#4A8999",
              "#8ABEC4",
              "#D98A4E",
              "#6FA3AC",
              "#B5D7DA",
            ];
            const sorted = [...budget.items].sort(
              (a, b) => b.amountInr - a.amountInr
            );
            const displayed = budgetView === "top" ? sorted.slice(0, 4) : sorted;

            return (
              <>
                <div className="h-2.5 w-full flex gap-0.5 rounded-full overflow-hidden bg-[#F4F9F9]">
                  {sorted.map((item, idx) => {
                    const pct =
                      budget.totalCostInr > 0
                        ? (item.amountInr / budget.totalCostInr) * 100
                        : 0;
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={item.category}
                        title={`${item.category}: ₹${item.amountInr.toLocaleString("en-IN")} (${Math.round(pct)}%)`}
                        style={{
                          width: `${pct}%`,
                          backgroundColor: palette[idx % palette.length],
                        }}
                        className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300"
                      />
                    );
                  })}
                </div>

                {/* Clean Itemized Rows */}
                <div className="divide-y divide-border-warm/50 pt-1">
                  {displayed.map((item, idx) => {
                    const color = palette[idx % palette.length];
                    const pct =
                      budget.totalCostInr > 0
                        ? Math.round((item.amountInr / budget.totalCostInr) * 100)
                        : 0;

                    return (
                      <div
                        key={item.category}
                        title={item.basis}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#F4F9F9] border border-border-warm flex items-center justify-center shrink-0">
                            <span
                              className="w-2.5 h-2.5 rounded-sm"
                              style={{ backgroundColor: color }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-navy truncate">
                              {item.category}
                            </p>
                            <p className="text-[11px] text-[#53727E]">
                              {pct}% of total
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-[11px] text-[#53727E]">
                            ₹{item.perPersonInr.toLocaleString("en-IN")}/pax
                          </p>
                          <p className="text-sm font-semibold text-navy tabular-nums">
                            ₹{item.amountInr.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>

        <p className="text-[11px] text-[#53727E] pt-1 border-t border-border-warm/60">
          Estimates only — verify live fares before booking.
          {!budget.withinBudget && budget.overBudgetAlternatives[0]
            ? ` · Tip: ${budget.overBudgetAlternatives[0]}`
            : ""}
        </p>
      </section>
    </div>
  );
}
