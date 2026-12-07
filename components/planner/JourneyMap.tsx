"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { JourneyMapPoint } from "@/lib/planner/types";
import { MapPin } from "lucide-react";

interface JourneyMapProps {
  points: JourneyMapPoint[];
  routePolyline: Array<[number, number]>;
  selectedPointId: string | null;
  onSelectPoint: (id: string) => void;
}

const TYPE_COLORS: Record<JourneyMapPoint["type"], string> = {
  Origin: "#101D2B",
  Stay: "#176B57",
  Attraction: "#124E66",
  Food: "#E8B978",
  Transit: "#2596A6",
  "En-route": "#F4A261",
};

export function JourneyMap({
  points,
  routePolyline,
  selectedPointId,
  onSelectPoint,
}: JourneyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const layerGroupRef = useRef<import("leaflet").LayerGroup | null>(null);

  const [dayFilter, setDayFilter] = useState<"all" | number>("all");
  const [viewMode, setViewMode] = useState<"destination" | "full">("destination");

  const dayNumbers = useMemo(() => {
    const nums = Array.from(new Set(points.map((p) => p.day).filter((d) => d > 0)));
    return nums.sort((a, b) => a - b);
  }, [points]);

  const visiblePoints = useMemo(() => {
    return points.filter((p) => {
      if (viewMode === "destination" && p.type === "Origin") return false;
      if (dayFilter === "all") return true;
      return p.day === dayFilter || p.type === "Stay";
    });
  }, [points, dayFilter, viewMode]);

  // Initialize Leaflet map instance
  useEffect(() => {
    let active = true;

    (async () => {
      if (!containerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (!active || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        zoomControl: true,
        scrollWheelZoom: false,
      }).setView([22.5726, 88.3639], 11);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    })();

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Update markers & polylines when visiblePoints or selectedPointId change
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = await import("leaflet");
      if (cancelled || !mapRef.current || !layerGroupRef.current) return;

      const map = mapRef.current;
      const group = layerGroupRef.current;
      group.clearLayers();

      // Draw intercity polyline when viewing full route
      if (viewMode === "full" && routePolyline.length > 1) {
        L.polyline(routePolyline, {
          color: "#101D2B",
          weight: 3,
          dashArray: "6 6",
          opacity: 0.75,
        }).addTo(group);
      }

      // Draw local sequence polyline for attraction/food stops on the same day or stay->stops
      const localPoints = visiblePoints.filter((p) => p.type !== "Origin");
      if (localPoints.length > 1) {
        L.polyline(
          localPoints.map((p) => [p.lat, p.lng] as [number, number]),
          {
            color: "#176B57",
            weight: 2.5,
            opacity: 0.8,
          }
        ).addTo(group);
      }

      // Add circle markers
      visiblePoints.forEach((pt, idx) => {
        const isSelected = pt.id === selectedPointId;
        const fillColor = TYPE_COLORS[pt.type] ?? "#124E66";
        const marker = L.circleMarker([pt.lat, pt.lng], {
          radius: isSelected ? 10 : 7,
          fillColor,
          color: isSelected ? "#F4A261" : "#FFFFFF",
          weight: isSelected ? 3 : 2,
          opacity: 1,
          fillOpacity: 0.95,
        });

        marker.bindTooltip(`${idx + 1}. ${pt.label}`, {
          direction: "top",
          offset: [0, -6],
        });

        marker.on("click", () => {
          onSelectPoint(pt.id);
        });

        marker.addTo(group);
      });

      const boundsPoints =
        viewMode === "full" && routePolyline.length > 1
          ? routePolyline
          : visiblePoints.map((p) => [p.lat, p.lng] as [number, number]);

      if (boundsPoints.length > 1) {
        map.fitBounds(L.latLngBounds(boundsPoints), { padding: [36, 36], maxZoom: 14 });
      } else if (boundsPoints.length === 1) {
        map.setView(boundsPoints[0], 13);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visiblePoints, routePolyline, selectedPointId, viewMode, onSelectPoint]);

  // Pan smoothly to newly selected marker
  useEffect(() => {
    if (!mapRef.current || !selectedPointId) return;
    const pt = points.find((p) => p.id === selectedPointId);
    if (!pt) return;
    if (pt.type === "Origin" && viewMode !== "full") {
      setViewMode("full");
      return;
    }
    mapRef.current.panTo([pt.lat, pt.lng], { animate: true });
  }, [selectedPointId, points, viewMode]);

  return (
    <div className="rounded-2xl bg-white border border-border-warm overflow-hidden">
      <div className="p-4 border-b border-border-warm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#176B57]" />
            <h3 className="font-heading font-semibold text-navy text-sm sm:text-base">
              Journey Map
            </h3>
          </div>
          <div className="inline-flex rounded-lg border border-border-warm bg-[#F4F9F9] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("destination")}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                viewMode === "destination"
                  ? "bg-navy text-white"
                  : "text-[#53727E] hover:text-navy"
              }`}
            >
              Destination
            </button>
            <button
              type="button"
              onClick={() => setViewMode("full")}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                viewMode === "full"
                  ? "bg-navy text-white"
                  : "text-[#53727E] hover:text-navy"
              }`}
            >
              Full Route
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setDayFilter("all")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
              dayFilter === "all"
                ? "bg-[#176B57] text-white"
                : "bg-[#F4F9F9] text-[#53727E] hover:text-navy"
            }`}
          >
            All stops
          </button>
          {dayNumbers.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDayFilter(d)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                dayFilter === d
                  ? "bg-[#176B57] text-white"
                  : "bg-[#F4F9F9] text-[#53727E] hover:text-navy"
              }`}
            >
              Day {d}
            </button>
          ))}
        </div>
      </div>

      <div ref={containerRef} className="w-full h-[340px] sm:h-[380px] z-0" />

      {/* Legend */}
      <div className="px-4 py-2.5 border-t border-border-warm bg-[#F4F9F9]/70 flex flex-wrap gap-3 text-[11px] text-[#53727E]">
        {(["Origin", "Stay", "Attraction", "Food"] as const).map((t) => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: TYPE_COLORS[t] }}
            />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
