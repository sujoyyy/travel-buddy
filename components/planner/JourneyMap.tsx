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
  Stay: "#124E66",
  Attraction: "#2596A6",
  Food: "#F4A261",
  Transit: "#176B57",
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
    const nums = Array.from(
      new Set(points.map((p) => p.day).filter((d) => d > 0))
    );
    return nums.sort((a, b) => a - b);
  }, [points]);

  const visiblePoints = useMemo(() => {
    return points.filter((p) => {
      if (viewMode === "destination" && p.type === "Origin") return false;
      if (dayFilter === "all") return true;
      return p.day === dayFilter;
    });
  }, [points, dayFilter, viewMode]);

  // Initialize Leaflet map instance with clean CartoDB Voyager tiles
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

  // Update numbered markers, dual-layer route polylines, and zoom bounds
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = await import("leaflet");
      if (cancelled || !mapRef.current || !layerGroupRef.current) return;

      const map = mapRef.current;
      const group = layerGroupRef.current;
      group.clearLayers();

      // Intercity polyline when viewing full route
      if (viewMode === "full" && routePolyline.length > 1) {
        L.polyline(routePolyline, {
          color: "#124E66",
          weight: 3,
          dashArray: "6 6",
          opacity: 0.75,
        }).addTo(group);
      }

      // Local route path with soft halo + dashed inner line
      const localPoints = visiblePoints.filter((p) => p.type !== "Origin");
      if (localPoints.length > 1) {
        const coords = localPoints.map((p) => [p.lat, p.lng] as [number, number]);
        L.polyline(coords, {
          color: "#2596A6",
          weight: 7,
          opacity: 0.18,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(group);

        L.polyline(coords, {
          color: "#124E66",
          weight: 2.5,
          dashArray: "5 5",
          opacity: 0.85,
        }).addTo(group);
      }

      // Numbered aesthetic markers
      let stopCounter = 0;
      visiblePoints.forEach((pt) => {
        const isSelected = pt.id === selectedPointId;
        const fillColor = TYPE_COLORS[pt.type] ?? "#2596A6";
        const badgeText =
          pt.type === "Origin"
            ? "★"
            : pt.type === "Stay"
              ? "H"
              : String(++stopCounter);

        const size = isSelected ? 30 : 24;
        const icon = L.divIcon({
          className: "",
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          html: `<div style="
            width:${size}px;
            height:${size}px;
            border-radius:9999px;
            background:${fillColor};
            color:#ffffff;
            border:2.5px solid ${isSelected ? "#F4A261" : "#ffffff"};
            box-shadow:0 3px 10px rgba(18,78,102,0.28);
            display:flex;
            align-items:center;
            justify-content:center;
            font-size:${isSelected ? "12px" : "11px"};
            font-weight:700;
            font-family:Plus Jakarta Sans,sans-serif;
            transition:transform 0.2s ease;
          ">${badgeText}</div>`,
        });

        const marker = L.marker([pt.lat, pt.lng], {
          icon,
          zIndexOffset: isSelected ? 500 : 0,
        });

        marker.bindTooltip(pt.label, {
          direction: "top",
          offset: [0, -12],
          className: "text-xs font-medium",
        });

        marker.on("click", () => {
          onSelectPoint(pt.id);
        });

        marker.addTo(group);
      });

      // Zoom/fit bounds cleanly whenever dayFilter, viewMode, or points change
      const boundsPoints =
        viewMode === "full" && routePolyline.length > 1
          ? routePolyline
          : visiblePoints.map((p) => [p.lat, p.lng] as [number, number]);

      if (boundsPoints.length > 1) {
        map.fitBounds(L.latLngBounds(boundsPoints), {
          padding: [40, 40],
          maxZoom: dayFilter === "all" ? 13 : 15,
          animate: true,
        });
      } else if (boundsPoints.length === 1) {
        map.setView(boundsPoints[0], 14, { animate: true });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visiblePoints, routePolyline, selectedPointId, viewMode, dayFilter, onSelectPoint]);

  const handleSelectDay = (day: "all" | number) => {
    setDayFilter(day);
    if (day !== "all" && viewMode === "full") {
      setViewMode("destination");
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-border-warm border-l-4 border-l-[#124E66] overflow-hidden">
      <div className="p-4 border-b border-border-warm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#2596A6]" />
            <h3 className="font-heading font-normal text-navy text-lg">
              Journey Map
            </h3>
          </div>
          <div className="inline-flex rounded-lg border border-border-warm bg-[#F4F9F9] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("destination")}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                viewMode === "destination"
                  ? "bg-[#124E66] text-white"
                  : "text-[#53727E] hover:text-navy"
              }`}
            >
              Destination
            </button>
            <button
              type="button"
              onClick={() => {
                setDayFilter("all");
                setViewMode("full");
              }}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                viewMode === "full"
                  ? "bg-[#124E66] text-white"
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
            onClick={() => handleSelectDay("all")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              dayFilter === "all"
                ? "bg-[#124E66] text-white"
                : "bg-[#F4F9F9] text-[#53727E] hover:text-navy"
            }`}
          >
            All stops
          </button>
          {dayNumbers.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleSelectDay(d)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                dayFilter === d
                  ? "bg-[#124E66] text-white"
                  : "bg-[#F4F9F9] text-[#53727E] hover:text-navy"
              }`}
            >
              Day {d}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        data-lenis-prevent
        className="w-full h-[350px] sm:h-[400px] z-0"
      />

      {/* Legend */}
      <div className="px-4 py-2.5 border-t border-border-warm bg-[#F4F9F9]/70 flex flex-wrap gap-3 text-[11px] text-[#53727E]">
        {(["Stay", "Attraction", "Food", "Origin"] as const).map((t) => (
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
