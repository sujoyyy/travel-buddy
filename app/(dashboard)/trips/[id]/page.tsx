import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTripById } from "@/lib/mock-data/getTrip";
import { BudgetCard } from "@/components/cards/BudgetCard";
import { Button } from "@/components/ui/Button";
import { AnimatedBorder } from "@/components/ui/animated-border";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  MapIcon,
  SparklesIcon,
} from "@/components/icons";

export default async function TripOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trip = getTripById(id);
  if (!trip) notFound();

  const completedChecklist = trip.checklist.filter((c) => c.completed).length;
  const remainingBudget = Math.max(0, trip.totalBudget - trip.spentBudget);

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BudgetCard
          label="Total Budget"
          amount={trip.totalBudget}
          subtitle={`Transport: ${trip.transport}`}
          accent="navy"
        />
        <BudgetCard
          label="Spent / Booked"
          amount={trip.spentBudget}
          subtitle={`Remaining: ₹${remainingBudget.toLocaleString("en-IN")}`}
          accent="forest"
        />
        <AnimatedBorder className="rounded-xl" contentClassName="p-5 border-l-4 border-l-sand-accent">
          <p className="text-xs font-medium text-[#53727E]">
            Checklist progress
          </p>
          <p className="font-heading text-2xl font-bold text-navy mt-1.5">
            {completedChecklist} / {trip.checklist.length} Done
          </p>
          <Link
            href={`/trips/${trip.id}/checklist`}
            className="text-xs font-semibold text-forest hover:underline mt-1 inline-block"
          >
            Open checklist →
          </Link>
        </AnimatedBorder>
      </div>

      {/* Cover & Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <AnimatedBorder className="lg:col-span-7 rounded-xl" contentClassName="overflow-hidden">
          <div className="h-56 bg-sand overflow-hidden">
            <img
              src={trip.coverImage}
              alt={trip.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-navy">
              Trip Highlights
            </h2>
            <ul className="space-y-2.5">
              {trip.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-navy"
                >
                  <CheckIcon className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </AnimatedBorder>

        {/* Quick Navigation Shortcuts */}
        <div className="lg:col-span-5 space-y-4">
          <AnimatedBorder className="rounded-xl" contentClassName="p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-navy">
              Workspace Shortcuts
            </h2>
            <div className="space-y-2.5">
              <Link
                href={`/trips/${trip.id}/itinerary`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-cream hover:bg-sand/70 border border-border-warm transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-navy">
                  <CalendarIcon className="w-4 h-4 text-forest" />
                  Daily Itinerary ({trip.itinerary.length} days planned)
                </span>
                <ArrowRightIcon className="w-4 h-4 text-[#53727E]" />
              </Link>
              <Link
                href={`/trips/${trip.id}/map`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-cream hover:bg-sand/70 border border-border-warm transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-navy">
                  <MapIcon className="w-4 h-4 text-forest" />
                  Interactive Route Map ({trip.markers.length} pins)
                </span>
                <ArrowRightIcon className="w-4 h-4 text-[#53727E]" />
              </Link>
              <Link
                href={`/trips/${trip.id}/guide`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-cream hover:bg-sand/70 border border-border-warm transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-navy">
                  <SparklesIcon className="w-4 h-4 text-forest" />
                  Ask Contextual AI Guide
                </span>
                <ArrowRightIcon className="w-4 h-4 text-[#53727E]" />
              </Link>
            </div>
          </AnimatedBorder>

          <AnimatedBorder className="rounded-xl" contentClassName="bg-sand/60 p-6">
            <p className="text-xs font-medium text-forest">
              Destination info
            </p>
            <p className="text-sm text-navy mt-1.5">
              Want to discover more local food spots or attractions in{" "}
              <span className="font-semibold">{trip.destination}</span>?
            </p>
            <Button
              href={`/explore/${trip.destinationSlug}`}
              variant="outline"
              size="sm"
              className="mt-4"
            >
              View Destination Guide
            </Button>
          </AnimatedBorder>
        </div>
      </div>
    </div>
  );
}
