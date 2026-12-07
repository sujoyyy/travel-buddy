import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DESTINATIONS } from "@/lib/mock-data/destinations";
import { AttractionCard } from "@/components/cards/AttractionCard";
import { Button } from "@/components/ui/Button";
import { AnimatedBorder } from "@/components/ui/animated-border";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  WalletIcon,
} from "@/components/icons";

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = DESTINATIONS.find((d) => d.slug === slug);

  if (!destination) {
    notFound();
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Hero Banner */}
      <section className="relative h-[300px] sm:h-[380px] rounded-xl bg-navy overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/35 to-transparent" />
        <div className="absolute inset-0 px-6 sm:px-8 flex flex-col justify-end pb-7 sm:pb-8 text-white">
          <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
            <Link href="/explore" className="text-white/80 hover:text-white">
              Explore
            </Link>
            <span className="text-white/50">/</span>
            <span className="px-2.5 py-0.5 rounded-md bg-forest text-white font-medium">
              {destination.category}
            </span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight">
                {destination.name}
              </h1>
              <p className="text-sm sm:text-base text-white/85 mt-1.5 flex items-center gap-2">
                <MapPinIcon className="w-4 h-4 text-sand-accent" />
                {destination.state}, {destination.region} · {destination.idealDuration}
              </p>
            </div>
            <Button
              href={`/plan?destination=${encodeURIComponent(destination.name)}`}
              variant="sand"
              size="lg"
            >
              Plan a Trip Here <ArrowRightIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-10">
          {/* Overview */}
          <AnimatedBorder className="rounded-xl" contentClassName="p-6 sm:p-7">
            <h2 className="font-heading text-xl font-bold text-navy">
              Overview
            </h2>
            <p className="text-sm sm:text-base text-[#53727E] mt-3 leading-relaxed">
              {destination.overview}
            </p>
            <div className="mt-5 pt-5 border-t border-border-warm">
              <h3 className="text-xs font-semibold text-forest mb-3">
                Trip highlights
              </h3>
              <ul className="space-y-2">
                {destination.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2.5 text-sm text-navy"
                  >
                    <CheckIcon className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </AnimatedBorder>

          {/* Top Attractions */}
          <section className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-navy">
              Top Attractions
            </h2>
            <div className="space-y-4">
              {destination.attractions.map((attr) => (
                <AttractionCard key={attr.id} attraction={attr} />
              ))}
            </div>
          </section>

          {/* Food Recommendations */}
          <section className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-navy">
              Local Food Recommendations
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {destination.foodRecommendations.map((food) => (
                <AnimatedBorder
                  key={food.name}
                  className="rounded-xl h-full"
                  contentClassName="p-5"
                >
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-sand text-navy">
                    {food.type}
                  </span>
                  <h3 className="font-heading font-semibold text-navy text-base mt-2.5">
                    {food.name}
                  </h3>
                  <p className="text-sm text-[#53727E] mt-1 leading-relaxed">
                    {food.description}
                  </p>
                  <p className="text-xs font-medium text-forest mt-3">
                    Where to try: {food.whereToTry}
                  </p>
                </AnimatedBorder>
              ))}
            </div>
          </section>

          {/* Travel Tips */}
          <section className="rounded-2xl bg-sand/55 border border-border-warm p-6">
            <h2 className="font-heading text-xl font-bold text-navy mb-3">
              Practical Travel Tips
            </h2>
            <ul className="space-y-2.5">
              {destination.travelTips.map((tip) => (
                <li
                  key={tip}
                  className="text-sm text-navy flex items-start gap-2.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-forest mt-2 shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <AnimatedBorder className="rounded-xl sticky top-24" contentClassName="p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#53727E] flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4 text-forest" />
                Best time to visit
              </p>
              <p className="font-heading font-semibold text-navy text-lg mt-1">
                {destination.bestTime}
              </p>
            </div>

            <div className="pt-4 border-t border-border-warm">
              <p className="text-xs font-medium text-[#53727E] flex items-center gap-1.5">
                <ClockIcon className="w-4 h-4 text-forest" />
                Ideal duration
              </p>
              <p className="font-heading font-semibold text-navy text-lg mt-1">
                {destination.idealDuration}
              </p>
            </div>

            <div className="pt-4 border-t border-border-warm space-y-2.5">
              <p className="text-xs font-medium text-[#53727E] flex items-center gap-1.5">
                <WalletIcon className="w-4 h-4 text-forest" />
                Estimated budget (per person)
              </p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#53727E]">Backpacker / Budget</span>
                <span className="font-semibold text-navy">
                  {destination.estimatedBudget.budget}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#53727E]">Mid-range Comfort</span>
                <span className="font-semibold text-navy">
                  {destination.estimatedBudget.midRange}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#53727E]">Luxury / Boutique</span>
                <span className="font-semibold text-navy">
                  {destination.estimatedBudget.luxury}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-border-warm space-y-2.5">
              <Button
                href={`/plan?destination=${encodeURIComponent(destination.name)}`}
                variant="primary"
                className="w-full"
              >
                Build Itinerary for {destination.name}
              </Button>
              <Button href="/guide" variant="outline" className="w-full">
                Ask AI Guide About {destination.name}
              </Button>
            </div>
          </AnimatedBorder>
        </aside>
      </div>
    </div>
  );
}
