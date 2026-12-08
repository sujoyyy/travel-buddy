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
    const keywords = clean
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      clean
    )}&gsrlimit=3&prop=pageimages&pithumbsize=240&format=json&origin=*`;

    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const pages = d?.query?.pages
          ? (Object.values(d.query.pages) as Array<{
              title?: string;
              thumbnail?: { source?: string };
            }>)
          : [];
        const matched = pages.find((p) => {
          if (!p.thumbnail?.source || !p.title) return false;
          const t = p.title.toLowerCase();
          return keywords.some((kw) => t.includes(kw));
        });
        if (matched?.thumbnail?.source) setSrc(matched.thumbnail.source);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [stop.imageUrl, stop.name, destination]);

  if (src && !imgFailed) {
    return (
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#D8EFF0] border border-border-warm shrink-0">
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
    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#D8EFF0]/60 border border-border-warm flex items-center justify-center shrink-0">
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
  const totalStopsCount = days.reduce((sum, d) => sum + d.stops.length, 0);

  return (
    <div className="space-y-6">
      {/* 1. Journey Summary Card with Dark Left Border */}
      <section className="rounded-2xl bg-white border border-border-warm border-l-4 border-l-[#124E66] p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-normal text-navy capitalize tracking-tight">
              {summary.routeLabel}
            </h2>
            <p className="text-xs sm:text-sm text-[#53727E] mt-1">
              {summary.startDate} → {summary.endDate} · {summary.totalDays} Days,{" "}
              {summary.nights} Nights · {summary.travellers}{" "}
              {summary.travellerType} · {summary.transport} ·{" "}
              <span className="font-semibold text-navy">
                Est. ₹{budget.totalCostInr.toLocaleString("en-IN")}
              </span>
              {plan.weather?.summaryText ? ` · ${plan.weather.summaryText}` : ""}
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
            {retrying ? "Updating..." : "Regenerate Itinerary"}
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

      {/* 2. Organized Timeline + Sticky Map & Trip Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Day Cards with Dark Left Border & Connected Timeline */}
        <div className="lg:col-span-7 space-y-5">
          {days.map((day) => (
            <div
              key={day.day}
              className="rounded-2xl bg-white border border-border-warm border-l-4 border-l-[#124E66] overflow-hidden"
            >
              {/* Day Header */}
              <div className="px-5 py-3.5 bg-[#F4F9F9]/70 border-b border-border-warm flex flex-wrap items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-md bg-[#124E66] text-white text-xs font-semibold shrink-0">
                  Day {day.day}
                </span>
                <h3 className="font-heading font-normal text-navy text-lg leading-snug">
                  {day.title}
                </h3>
                <span className="text-xs text-[#53727E] sm:ml-auto">
                  {day.date} · {day.areaFocus}
                </span>
              </div>

              {/* Connected Vertical Stops */}
              <div className="p-4 sm:p-5 space-y-3">
                {day.stops.map((stop, idx) => {
                  const isExpanded = expandedStopId === stop.id;
                  const isSelected = selectedPointId === stop.id;
                  const isLast = idx === day.stops.length - 1;
                  const dotColor =
                    stop.type === "Food"
                      ? "#F4A261"
                      : stop.type === "Stay"
                        ? "#124E66"
                        : stop.type === "Experience"
                          ? "#176B57"
                          : "#2596A6";

                  return (
                    <div key={stop.id} className="flex items-stretch gap-3">
                      {/* Left Time Pill + Vertical Connector */}
                      <div className="flex items-start gap-2.5 shrink-0 pt-2">
                        <span className="w-[68px] text-center px-1.5 py-1 rounded-md bg-[#F4F9F9] border border-border-warm text-[11px] font-semibold text-navy tabular-nums">
                          {stop.suggestedTime}
                        </span>
                        <div className="flex flex-col items-center self-stretch">
                          <span
                            className={`w-3 h-3 rounded-full border-2 border-white shadow-xs mt-1.5 transition-transform ${
                              isSelected ? "scale-125 ring-2 ring-[#124E66]/30" : ""
                            }`}
                            style={{ backgroundColor: dotColor }}
                          />
                          {!isLast && (
                            <span
                              className="w-0.5 flex-1 mt-1 rounded-full opacity-40"
                              style={{ backgroundColor: dotColor }}
                            />
                          )}
                        </div>
                      </div>

                      {/* Stop Card with Right-Side Square Image */}
                      <div
                        className={`flex-1 min-w-0 rounded-xl border transition-colors ${
                          isSelected
                            ? "border-[#124E66] bg-[#F4F9F9]/50"
                            : "border-border-warm bg-white hover:border-[#124E66]/40"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPointId(stop.id);
                            setExpandedStopId(isExpanded ? null : stop.id);
                          }}
                          className="w-full p-3.5 flex items-start justify-between gap-3.5 text-left cursor-pointer"
                        >
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <p className="font-semibold text-navy text-sm sm:text-[15px] leading-snug">
                              {stop.name}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#53727E]">
                              <span className="px-2 py-0.5 rounded bg-[#D8EFF0] text-[#124E66] font-medium">
                                {stop.type}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#2596A6]" />
                                {stop.visitDuration}
                              </span>
                              <span>·</span>
                              <span className="font-semibold text-navy">
                                {stop.entryFeeInr === 0
                                  ? "Free"
                                  : `₹${stop.entryFeeInr}`}
                              </span>
                            </div>

                            <p className="text-xs text-[#53727E] leading-relaxed line-clamp-2">
                              {stop.description}
                            </p>
                          </div>

                          <StopThumbnail
                            stop={stop}
                            destination={summary.destination}
                          />
                        </button>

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

          {/* Recommended Stays */}
          <div className="rounded-2xl bg-white border border-border-warm border-l-4 border-l-[#124E66] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-normal text-navy text-lg">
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
                      ? "border-[#124E66] bg-[#F4F9F9]"
                      : "border-border-warm hover:border-[#124E66]/40"
                  }`}
                >
                  <HotelPhoto
                    name={hotel.name}
                    destination={summary.destination}
                    imageUrl={hotel.imageUrl}
                  />
                  <div className="p-3.5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-navy text-sm">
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

        {/* Right: Sticky Synchronized Map + Trip Summary Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-5">
          <JourneyMap
            points={plan.mapPoints}
            routePolyline={plan.routePolyline}
            selectedPointId={selectedPointId}
            onSelectPoint={setSelectedPointId}
          />

          <div className="rounded-2xl bg-white border border-border-warm border-l-4 border-l-[#124E66] p-5 space-y-3">
            <h3 className="font-heading font-normal text-navy text-lg">
              Trip Summary
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[#53727E]">Distance</p>
                <p className="font-semibold text-navy mt-0.5">
                  {outbound.distanceKm ? `~${outbound.distanceKm} km` : "By route"}
                </p>
              </div>
              <div>
                <p className="text-[#53727E]">Travel Mode</p>
                <p className="font-semibold text-navy mt-0.5 truncate">
                  {summary.transport}
                </p>
              </div>
              <div>
                <p className="text-[#53727E]">Total Stops</p>
                <p className="font-semibold text-navy mt-0.5">
                  {totalStopsCount} stops
                </p>
              </div>
              <div>
                <p className="text-[#53727E]">Outbound</p>
                <p className="font-semibold text-navy mt-0.5">
                  {outbound.durationText}
                </p>
              </div>
              <div>
                <p className="text-[#53727E]">Return</p>
                <p className="font-semibold text-navy mt-0.5">
                  {returnJourney.durationText}
                </p>
              </div>
              <div>
                <p className="text-[#53727E]">Stay</p>
                <p className="font-semibold text-navy mt-0.5 truncate">
                  {accommodations[0]?.name ?? summary.accommodationPreference}
                </p>
              </div>
            </div>
          </div>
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
