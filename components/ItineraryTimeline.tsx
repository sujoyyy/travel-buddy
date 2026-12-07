import React from "react";
import { ItineraryDay } from "@/lib/types";
import { ClockIcon, MapPinIcon } from "./icons";
import { AnimatedBorder } from "./ui/animated-border";

interface ItineraryTimelineProps {
  days: ItineraryDay[];
}

const categoryColors: Record<string, string> = {
  Sightseeing: "bg-forest-tint text-forest",
  Food: "bg-sand text-navy",
  Transit: "bg-navy/10 text-navy",
  Stay: "bg-sand/70 text-navy",
  Experience: "bg-forest/10 text-forest",
};

export function ItineraryTimeline({ days }: ItineraryTimelineProps) {
  return (
    <div className="space-y-8">
      {days.map((day) => (
        <AnimatedBorder
          key={day.day}
          className="rounded-xl"
          contentClassName="p-5 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border-warm">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-navy text-white text-xs font-semibold">
                  Day {day.day}
                </span>
                <span className="text-xs text-[#53727E] font-medium">
                  {day.date}
                </span>
              </div>
              <h3 className="font-heading text-lg font-semibold text-navy mt-2">
                {day.title}
              </h3>
            </div>
            <p className="text-sm text-[#53727E] max-w-md">{day.summary}</p>
          </div>

          <div className="mt-5 relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-border-warm">
            {day.activities.map((act) => (
              <div key={act.id} className="relative">
                <span
                  className="absolute -left-6 top-1.5 w-[18px] h-[18px] rounded-full bg-cream border-2 border-forest flex items-center justify-center"
                  aria-hidden="true"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-forest" />
                </span>

                <div className="rounded-xl bg-cream/60 border border-border-warm/80 p-4 hover:bg-cream transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-forest">
                        {act.time}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                          categoryColors[act.category] ?? "bg-sand text-navy"
                        }`}
                      >
                        {act.category}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-navy">
                      {act.cost === 0 ? "Free" : `₹${act.cost.toLocaleString("en-IN")}`}
                    </span>
                  </div>

                  <h4 className="font-heading font-semibold text-navy text-sm sm:text-base mt-1.5">
                    {act.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#53727E] mt-1">
                    {act.notes}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-[#53727E]">
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon className="w-3.5 h-3.5 text-forest" />
                      {act.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ClockIcon className="w-3.5 h-3.5 text-forest" />
                      {act.duration}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AnimatedBorder>
      ))}
    </div>
  );
}
