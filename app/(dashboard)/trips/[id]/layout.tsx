import React from "react";
import { notFound } from "next/navigation";
import { getTripById } from "@/lib/mock-data/getTrip";
import { TripWorkspaceNav } from "@/components/layout/TripWorkspaceNav";

export default async function TripWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const trip = getTripById(id);

  if (!trip) {
    notFound();
  }

  return (
    <div>
      <TripWorkspaceNav trip={trip} />
      {children}
    </div>
  );
}
