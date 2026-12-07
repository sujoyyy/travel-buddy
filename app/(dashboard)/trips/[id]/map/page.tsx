"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { getTripById } from "@/lib/mock-data/getTrip";
import { MapMarker } from "@/lib/types";
import { ClockIcon, MapPinIcon } from "@/components/icons";
import { AnimatedBorder } from "@/components/ui/animated-border";

const MARKER_TYPES = ["All", "Attraction", "Stay", "Food", "Transit"] as const;

const markerColor: Record<MapMarker["type"], string> = {
  Attraction: "bg-forest text-white border-white",
  Stay: "bg-navy text-white border-white",
  Food: "bg-sand-accent text-navy border-white",
  Transit: "bg-[#53727E] text-white border-white",
};

export default function TripMapPage() {
  const params = useParams<{ id: string }>();
  const trip = getTripById(params.id);

  const [filterType, setFilterType] =
    useState<(typeof MARKER_TYPES)[number]>("All");
  const [selectedId, setSelectedId] = useState<string>(
    trip?.markers[0]?.id ?? ""
  );
  const [zoom, setZoom] = useState(1);

  if (!trip) return null;

  const visibleMarkers =
    filterType === "All"
      ? trip.markers
      : trip.markers.filter((m) => m.type === filterType);

  const activeMarker =
    visibleMarkers.find((m) => m.id === selectedId) ?? visibleMarkers[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-navy">
            Interactive Route Map
          </h2>
          <p className="text-sm text-[#53727E]">
            Click any pin to inspect timings, notes, and stop type.
          </p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {MARKER_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                filterType === t
                  ? "bg-navy text-white"
                  : "bg-white border border-border-warm text-[#53727E]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stylized Interactive Map Canvas */}
        <div className="lg:col-span-8 rounded-xl bg-[#D8EFF0] border border-border-warm relative h-[430px] overflow-hidden select-none">
          {/* Topographic / Route Grid SVG */}
          <div
            className="w-full h-full transition-transform duration-300 relative"
            style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
          >
            <svg
              viewBox="0 0 800 500"
              className="w-full h-full opacity-60"
              preserveAspectRatio="none"
            >
              {/* Stylized river & route */}
              <path
                d="M 0 360 Q 220 310 420 370 T 800 320"
                fill="none"
                stroke="#A6D6DC"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d="M 190 370 Q 340 280 450 190 T 545 120"
                fill="none"
                stroke="#124E66"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
            </svg>

            {/* Markers */}
            {visibleMarkers.map((marker) => {
              const isSelected = activeMarker?.id === marker.id;
              return (
                <button
                  key={marker.id}
                  type="button"
                  onClick={() => setSelectedId(marker.id)}
                  style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform ${
                    isSelected ? "scale-115 z-20" : "hover:scale-105 z-10"
                  }`}
                >
                  <div
                    className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                      markerColor[marker.type]
                    } ${isSelected ? "outline-2 outline-navy" : ""}`}
                  >
                    <MapPinIcon className="w-3.5 h-3.5" />
                    <span>{marker.name}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Zoom Controls */}
          <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-30">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.15).toFixed(2)))}
              aria-label="Zoom in"
              className="w-9 h-9 rounded-xl bg-white border border-border-warm text-navy font-bold shadow-xs hover:bg-cream cursor-pointer"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
              aria-label="Zoom out"
              className="w-9 h-9 rounded-xl bg-white border border-border-warm text-navy font-bold shadow-xs hover:bg-cream cursor-pointer"
            >
              −
            </button>
          </div>
        </div>

        {/* Selected Pin & List */}
        <div className="lg:col-span-4 space-y-4">
          {activeMarker && (
            <AnimatedBorder className="rounded-xl" contentClassName="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-forest-tint text-forest">
                  {activeMarker.type} · Day {activeMarker.day}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#53727E]">
                  <ClockIcon className="w-3.5 h-3.5 text-forest" />
                  {activeMarker.timing}
                </span>
              </div>
              <h3 className="font-heading text-lg font-bold text-navy">
                {activeMarker.name}
              </h3>
              <p className="text-sm text-[#53727E] leading-relaxed">
                {activeMarker.description}
              </p>
            </AnimatedBorder>
          )}

          <AnimatedBorder className="rounded-xl" contentClassName="p-4 space-y-2">
            <p className="text-xs font-semibold text-[#53727E] px-1">
              Pinned locations ({visibleMarkers.length})
            </p>
            {visibleMarkers.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-between transition-colors cursor-pointer ${
                  activeMarker?.id === m.id
                    ? "bg-sand text-navy font-semibold"
                    : "hover:bg-cream text-[#53727E]"
                }`}
              >
                <span>{m.name}</span>
                <span className="text-[11px] text-[#53727E]">Day {m.day}</span>
              </button>
            ))}
          </AnimatedBorder>
        </div>
      </div>
    </div>
  );
}
