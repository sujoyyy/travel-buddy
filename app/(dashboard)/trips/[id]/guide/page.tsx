import React from "react";
import { notFound } from "next/navigation";
import { getTripById } from "@/lib/mock-data/getTrip";
import { ChatInterface } from "@/components/ChatInterface";

export default async function TripGuidePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trip = getTripById(id);
  if (!trip) notFound();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading text-xl font-bold text-navy">
          Trip AI Assistant
        </h2>
        <p className="text-sm text-[#53727E]">
          Contextual guide pre-loaded with your {trip.destination} dates, pace,
          and budget.
        </p>
      </div>

      <ChatInterface
        initialMessages={trip.guideHistory}
        contextTitle={`${trip.title} — AI Guide`}
        contextSubtitle={`${trip.daysCount} days · ${trip.travellers} ${trip.travellerType} · ₹${trip.totalBudget.toLocaleString("en-IN")}`}
        tripDestination={trip.destination}
        quickPrompts={[
          `Best local food in ${trip.destination}?`,
          "What should we pack for this weather?",
          "Optimize our Day 2 budget",
        ]}
      />
    </div>
  );
}
