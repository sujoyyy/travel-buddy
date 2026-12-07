import React from "react";
import { Button } from "@/components/ui/Button";
import { AnimatedBorder } from "@/components/ui/animated-border";
import {
  ArrowRightIcon,
  CalendarIcon,
  MapPinIcon,
  MessageSquareIcon,
  SparklesIcon,
  WalletIcon,
} from "@/components/icons";

const steps = [
  {
    number: "01",
    title: "Enter your travel preferences and destination",
    description:
      "Share your starting city, destination or multi-stop route, travel dates, group size, preferred pace, and INR budget.",
    detail: "Supports solo trips, couples, families, and friend groups.",
    icon: CalendarIcon,
  },
  {
    number: "02",
    title: "Generate a personalized travel plan",
    description:
      "TravelBuddy structures day-by-day schedules around Indian train timings, road travel hours, and seasonal weather.",
    detail: "Balanced mornings, local food stops, and evening viewpoints.",
    icon: SparklesIcon,
  },
  {
    number: "03",
    title: "Explore your itinerary, routes, and estimated budget",
    description:
      "Open your trip workspace to review daily timelines, pinned route maps, category-wise expenses, and packing checklists.",
    detail: "Organized in one shared trip workspace.",
    icon: WalletIcon,
  },
  {
    number: "04",
    title: "Use TravelBuddy as your AI travel companion",
    description:
      "Ask contextual questions anytime — from vegetarian food spots and Inner Line Permits to adjusting your daily pace.",
    detail: "Your guide stays aware of your trip details.",
    icon: MessageSquareIcon,
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      {/* Header */}
      <section className="space-y-4 max-w-3xl">
        <p className="text-sm font-medium text-forest">Step-by-step guide</p>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold text-navy tracking-tight leading-[1.15]">
          How TravelBuddy turns ideas into structured trips.
        </h1>
        <p className="text-base sm:text-lg text-[#53727E] leading-relaxed">
          Go from a destination idea to an organized itinerary, budget tracker,
          and AI companion in four steps.
        </p>
      </section>

      {/* 4 Steps Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <AnimatedBorder
              key={step.number}
              className="rounded-xl h-full"
              contentClassName="p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Icon className="w-5 h-5 text-forest" />
                  <span className="font-heading text-xs font-semibold text-[#53727E]">
                    Step {step.number}
                  </span>
                </div>
                <h2 className="font-heading text-xl font-semibold text-navy">
                  {step.title}
                </h2>
                <p className="text-sm text-[#53727E] mt-2.5 leading-relaxed">
                  {step.description}
                </p>
              </div>
              <p className="text-xs font-medium text-forest mt-5 pt-4 border-t border-border-warm/70 flex items-center gap-1.5">
                <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                {step.detail}
              </p>
            </AnimatedBorder>
          );
        })}
      </section>

      {/* CTA */}
      <section className="rounded-xl bg-navy text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-heading text-2xl font-bold">
            Ready to plan your next trip?
          </h2>
          <p className="text-sm text-white/75 mt-1.5">
            Open the dashboard or build your first itinerary in minutes.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button href="/explore" variant="sand" size="md">
            Start Exploring
          </Button>
          <Button href="/plan" variant="primary" size="md">
            Plan a Trip <ArrowRightIcon className="w-4 h-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}
