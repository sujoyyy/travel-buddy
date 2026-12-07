"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DESTINATIONS } from "@/lib/mock-data/destinations";
import { Destination } from "@/lib/types";
import { DestinationCard } from "@/components/cards/DestinationCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterControls } from "@/components/FilterControls";
import { EmptyState } from "@/components/ui/EmptyState";
import { CompassIcon } from "@/components/icons";
import AnimatedLoadingSkeleton from "@/components/ui/animated-loading-skeleton";

const EXPLORE_GROUPS = [
  "All",
  "North India",
  "South India",
  "North-East",
  "West & Central",
  "East & Islands",
  "Mountains",
  "Beaches",
  "Heritage",
  "Spiritual",
  "Wildlife",
  "Backwaters & Offbeat",
] as const;

type ExploreGroup = (typeof EXPLORE_GROUPS)[number];

function matchesGroup(d: Destination, group: ExploreGroup): boolean {
  switch (group) {
    case "All":
      return true;
    case "North India":
      return (
        d.region === "North India" ||
        d.region === "Himalayas" ||
        d.region === "Himalayan Foothills"
      );
    case "South India":
      return d.region === "South India";
    case "North-East":
      return d.region === "Northeast India";
    case "West & Central":
      return (
        d.region === "West India" ||
        d.region === "Central India" ||
        d.state === "Rajasthan" ||
        d.state === "Goa"
      );
    case "East & Islands":
      return d.region === "East India" || d.region === "Islands";
    case "Mountains":
      return d.category === "Mountains";
    case "Beaches":
      return d.category === "Beaches";
    case "Heritage":
      return d.category === "Heritage";
    case "Spiritual":
      return d.category === "Spiritual";
    case "Wildlife":
      return d.category === "Wildlife";
    case "Backwaters & Offbeat":
      return d.category === "Backwaters" || d.category === "Offbeat";
  }
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [group, setGroup] = useState<ExploreGroup>("All");
  const [columnCount, setColumnCount] = useState(3);

  useEffect(() => {
    const updateColumns = () => {
      if (window.innerWidth >= 1024) setColumnCount(3);
      else if (window.innerWidth >= 768) setColumnCount(2);
      else setColumnCount(1);
    };
    updateColumns();
    window.addEventListener("resize", updateColumns);
    return () => window.removeEventListener("resize", updateColumns);
  }, []);

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      const inGroup = matchesGroup(d, group);
      const inQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q);
      return inGroup && inQuery;
    });
  }, [query, group]);

  const columns = useMemo(() => {
    const cols: Destination[][] = Array.from({ length: columnCount }, () => []);
    filteredDestinations.forEach((dest, idx) => {
      cols[idx % columnCount].push(dest);
    });
    return cols;
  }, [filteredDestinations, columnCount]);

  return (
    <div className="space-y-8">
      {/* Header, Search & Filter Bar */}
      <div className="space-y-4">
        <h1
          style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
          className="text-4xl sm:text-[54px] leading-tight font-normal text-navy tracking-tight"
        >
          Explore India&apos;s routes
        </h1>

        <div className="max-w-xl">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search by city, state, or vibe (e.g., Rajasthan, Mountains)..."
          />
        </div>

        <FilterControls
          options={EXPLORE_GROUPS}
          selected={group}
          onSelect={setGroup}
        />
      </div>

      {/* Destination Cards */}
      <section>
        {filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {columns.map((col, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-6 min-w-0">
                {col.map((dest) => (
                  <DestinationCard key={dest.slug} destination={dest} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CompassIcon className="w-6 h-6" />}
            title="No destinations match your filters"
            description="Try clearing your search query or switching back to All."
            actionLabel="Reset filters"
            onAction={() => {
              setQuery("");
              setGroup("All");
            }}
          />
        )}
      </section>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<AnimatedLoadingSkeleton variant="explore" />}>
      <ExploreContent />
    </Suspense>
  );
}
