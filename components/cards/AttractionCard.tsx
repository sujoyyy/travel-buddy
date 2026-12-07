import React from "react";
import { Attraction } from "@/lib/types";
import { ClockIcon, MapPinIcon } from "../icons";
import { AnimatedBorder } from "../ui/animated-border";

export function AttractionCard({ attraction }: { attraction: Attraction }) {
  return (
    <AnimatedBorder
      className="rounded-xl"
      contentClassName="overflow-hidden flex flex-col sm:flex-row"
    >
      <div className="sm:w-44 h-44 sm:h-auto shrink-0 bg-sand overflow-hidden">
        <img
          src={attraction.image}
          alt={attraction.name}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-medium text-forest bg-forest-tint px-2.5 py-0.5 rounded-md">
            {attraction.category}
          </span>
          <h4 className="font-heading font-semibold text-navy text-base mt-2">
            {attraction.name}
          </h4>
          <p className="text-sm text-[#53727E] mt-1 leading-relaxed">
            {attraction.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-4 pt-3 border-t border-border-warm/60 text-xs text-[#53727E]">
          <span className="inline-flex items-center gap-1">
            <ClockIcon className="w-3.5 h-3.5 text-forest" />
            {attraction.duration} · Best: {attraction.bestTime}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPinIcon className="w-3.5 h-3.5 text-forest" />
            {attraction.location}
          </span>
          <span className="font-medium text-navy ml-auto">
            {attraction.entryFee}
          </span>
        </div>
      </div>
    </AnimatedBorder>
  );
}
