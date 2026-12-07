"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SavedPlace } from "@/lib/types";
import {
  getSavedPlaces,
  removeSavedPlaceById,
  subscribeSavedPlaces,
} from "@/lib/saved-store";
import { SearchBar } from "@/components/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookmarkIcon, MapPinIcon, TrashIcon } from "@/components/icons";

export default function SavedPlacesPage() {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [savedQuery, setSavedQuery] = useState("");

  useEffect(() => {
    const sync = () => setSavedPlaces(getSavedPlaces());
    sync();
    return subscribeSavedPlaces(sync);
  }, []);

  const filteredSaved = useMemo(() => {
    const q = savedQuery.trim().toLowerCase();
    if (!q) return savedPlaces;
    return savedPlaces.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q)
    );
  }, [savedPlaces, savedQuery]);

  const handleRemoveSaved = (id: string) => {
    setSavedPlaces(removeSavedPlaceById(id));
  };

  return (
    <div className="space-y-6">
      <h1
        style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
        className="text-4xl sm:text-[54px] leading-tight font-normal text-navy tracking-tight"
      >
        Saved Places
      </h1>

      {savedPlaces.length > 0 && (
        <div className="max-w-md">
          <SearchBar
            value={savedQuery}
            onChange={setSavedQuery}
            placeholder="Search saved places..."
          />
        </div>
      )}

      {filteredSaved.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSaved.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-border-warm overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-sand overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-medium bg-white/95 text-navy">
                  {item.type}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSaved(item.id)}
                  aria-label={`Remove ${item.name} from saved`}
                  className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 text-navy hover:text-red-600 flex items-center justify-center cursor-pointer"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h2 className="font-heading font-normal text-navy text-xl">
                  {item.name}
                </h2>
                <p className="text-xs text-[#53727E] flex items-center gap-1 mt-0.5">
                  <MapPinIcon className="w-3.5 h-3.5 text-[#176B57]" />
                  {item.destination}
                </p>
                <p className="text-sm text-[#53727E] mt-3 leading-relaxed">
                  {item.note}
                </p>

                <div className="mt-auto pt-4 border-t border-border-warm/70 flex items-center justify-between text-xs">
                  <span className="text-[#53727E]">Saved {item.savedAt}</span>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/explore/${item.destinationSlug}`}
                      className="font-medium text-navy hover:text-[#176B57]"
                    >
                      Details
                    </Link>
                    <Link
                      href={`/plan?destination=${encodeURIComponent(item.name)}`}
                      className="font-semibold text-[#176B57] hover:underline"
                    >
                      Plan trip →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BookmarkIcon className="w-5 h-5" />}
          title="No saved places yet"
          description="Bookmark destinations in Explore and they will appear here."
          actionLabel="Explore Destinations"
          actionHref="/explore"
        />
      )}
    </div>
  );
}
