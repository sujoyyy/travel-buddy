import React, { Suspense } from "react";
import { TripPlanningForm } from "@/components/TripPlanningForm";
import AnimatedLoadingSkeleton from "@/components/ui/animated-loading-skeleton";

async function PlanPageContent({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  const params = await searchParams;
  return <TripPlanningForm initialDestination={params.destination ?? ""} />;
}

export default function PlanTripPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  return (
    <div className="space-y-6">
      <h1
        style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
        className="text-4xl sm:text-[45px] leading-tight font-normal text-navy tracking-tight"
      >
        Plan a trip
      </h1>

      <Suspense fallback={<AnimatedLoadingSkeleton variant="itinerary" />}>
        <PlanPageContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
