import React from "react";
import { Button } from "@/components/ui/Button";
import { AnimatedBorder } from "@/components/ui/animated-border";
import {
  ArrowRightIcon,
  CompassIcon,
  SparklesIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/icons";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      {/* What TravelBuddy Is */}
      <section className="space-y-4 max-w-3xl">
        <p className="text-sm font-medium text-forest">About TravelBuddy</p>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold text-navy tracking-tight leading-[1.15]">
          A personal AI travel companion built for calmer, structured journeys.
        </h1>
        <p className="text-base sm:text-lg text-[#53727E] leading-relaxed">
          TravelBuddy is a trip-planning workspace designed initially for Indian
          travellers, with an architecture ready for international routes. It
          brings together destination discovery, day-by-day itineraries, INR
          budgeting, route maps, and checklists in one place.
        </p>
      </section>

      {/* Why Created & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatedBorder className="rounded-xl h-full" contentClassName="p-6 sm:p-7 space-y-2.5">
          <p className="text-xs font-medium text-forest">Why it was created</p>
          <h2 className="font-heading text-xl font-bold text-navy">
            Ending the 15-tab planning chaos
          </h2>
          <p className="text-sm text-[#53727E] leading-relaxed">
            Planning even a short 4-day trip across India often meant juggling
            scattered blogs, unrealistic drive estimates, train schedules, and
            spreadsheets. TravelBuddy replaces that friction with clear daily
            pacing.
          </p>
        </AnimatedBorder>

        <AnimatedBorder className="rounded-xl h-full" contentClassName="bg-sand/70 p-6 sm:p-7 space-y-2.5">
          <p className="text-xs font-medium text-forest">Our mission</p>
          <h2 className="font-heading text-xl font-bold text-navy">
            Make travel planning easier and smarter
          </h2>
          <p className="text-sm text-[#53727E] leading-relaxed">
            We handle the heavy lifting of routing, budgeting, and preparation
            so travellers can focus on experiencing places at their own rhythm.
          </p>
        </AnimatedBorder>
      </section>

      {/* How AI Helps */}
      <section className="space-y-5">
        <div>
          <p className="text-xs font-medium text-forest">Intelligent assistance</p>
          <h2 className="font-heading text-2xl font-bold text-navy mt-1">
            How AI helps travellers plan better journeys
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            {
              title: "Context-Aware Itineraries",
              desc: "Balances landmark visits with realistic transit times, seasonal weather, and your preferred pace.",
              icon: SparklesIcon,
            },
            {
              title: "India-First Local Knowledge",
              desc: "Accounts for IRCTC rail connections, hill-station driving hours, Inner Line Permits, and regional dining.",
              icon: CompassIcon,
            },
            {
              title: "Transparent INR Budgeting",
              desc: "Estimates costs across stays, transport, food, and activities before you commit.",
              icon: WalletIcon,
            },
            {
              title: "Tailored to Your Group",
              desc: "Adapts recommendations whether you are travelling solo, as a couple, with family, or with friends.",
              icon: UsersIcon,
            },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <AnimatedBorder
                key={v.title}
                className="rounded-xl h-full"
                contentClassName="p-6"
              >
                <Icon className="w-5 h-5 text-forest mb-3" />
                <h3 className="font-heading text-lg font-semibold text-navy">
                  {v.title}
                </h3>
                <p className="text-sm text-[#53727E] mt-2 leading-relaxed">
                  {v.desc}
                </p>
              </AnimatedBorder>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-xl bg-navy text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-heading text-2xl font-bold">
            Ready to map your next trip?
          </h2>
          <p className="text-sm text-white/75 mt-1.5">
            Open your TravelBuddy dashboard or start building a personalized
            itinerary.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button href="/explore" variant="sand">
            Start Exploring
          </Button>
          <Button href="/plan" variant="primary">
            Plan a Trip <ArrowRightIcon className="w-4 h-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}
