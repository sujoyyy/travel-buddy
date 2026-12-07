"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Compass, MapPin, ArrowRight } from "lucide-react";

import { Destination } from "@/lib/types";
import {
  getSavedPlaces,
  isDestinationSaved,
  subscribeSavedPlaces,
  toggleDestinationSaved,
} from "@/lib/saved-store";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DestinationCardProps {
  destination: Destination;
  initialSaved?: boolean;
}

export function DestinationCard({
  destination,
  initialSaved = false,
}: DestinationCardProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const sync = () => {
      setSaved(isDestinationSaved(destination.slug, getSavedPlaces()));
    };
    sync();
    return subscribeSavedPlaces(sync);
  }, [destination.slug]);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = toggleDestinationSaved(destination);
    setSaved(isDestinationSaved(destination.slug, updated));
  };

  const detailVariants = {
    hidden: { opacity: 0, height: 0, marginTop: 0 },
    visible: {
      opacity: 1,
      height: "auto",
      marginTop: "0.85rem",
      transition: { duration: 0.28, ease: "easeInOut" as const },
    },
  };

  const tags = [
    destination.category,
    destination.region,
    ...(destination.isHiddenGem ? ["Hidden gem"] : []),
  ];

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
      className="w-full cursor-pointer"
    >
      <Card className="overflow-hidden rounded-xl border-border shadow-sm transition-shadow duration-300 hover:shadow-md flex flex-col">
        {/* Card Image */}
        <Link
          href={`/explore/${destination.slug}`}
          className="relative h-44 w-full block overflow-hidden bg-sand"
        >
          <img
            src={destination.image}
            alt={`${destination.name}, ${destination.state}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
        </Link>

        {/* Body */}
        <div className="p-4 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{destination.idealDuration}</span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      destination.isHiddenGem ? "bg-[#F4A261]" : "bg-[#2596A6]"
                    )}
                    aria-hidden="true"
                  />
                  <span>{destination.bestTime}</span>
                </div>
              </div>

              <Link
                href={`/explore/${destination.slug}`}
                className="mt-1 text-lg font-semibold text-card-foreground hover:text-navy transition-colors truncate"
              >
                {destination.name}
              </Link>
              <p className="text-xs text-muted-foreground mt-0.5">
                {destination.state}
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={saved ? "Remove from saved" : "Save destination"}
              className={cn(
                "p-2 rounded-lg border transition-colors cursor-pointer shrink-0",
                saved
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              )}
            >
              <Bookmark
                size={16}
                className={saved ? "fill-current" : undefined}
              />
            </button>
          </div>

          {/* Animated description & tags on hover */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                key="details"
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={detailVariants}
                className="overflow-hidden"
              >
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {destination.tagline}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Card Footer */}
        <div className="flex items-center justify-between border-t border-border p-4">
          <div className="text-xs">
            <span className="text-muted-foreground">From </span>
            <span className="font-semibold text-card-foreground">
              {destination.estimatedBudget.budget.split("–")[0].trim()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/explore/${destination.slug}`}
              aria-label={`Explore ${destination.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#124E66] text-white hover:bg-[#2596A6] transition-colors"
              title="Destination guide"
            >
              <MapPin size={14} />
            </Link>
            <Link
              href={`/plan?destination=${encodeURIComponent(destination.name)}`}
              aria-label={`Plan a trip to ${destination.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F4A261] text-[#124E66] hover:opacity-90 transition-opacity"
              title="Plan a trip"
            >
              <Compass size={14} />
            </Link>
            <Link
              href={`/explore/${destination.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-card-foreground hover:underline ml-1"
            >
              Open <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
