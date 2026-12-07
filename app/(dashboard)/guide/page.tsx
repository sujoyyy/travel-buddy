import React from "react";
import { ChatInterface } from "@/components/ChatInterface";

export default function GeneralGuidePage() {
  return (
    <div className="w-full h-[calc(100vh-8.5rem)] min-h-[540px] flex flex-col">
      <ChatInterface
        initialMessages={[]}
        contextTitle="How can I help plan your trip?"
        contextSubtitle="Ask about routes, budgets, weather, or permits across India."
        quickPrompts={[
          "Best 4-day winter trip under ₹15,000 from Delhi",
          "Compare South Goa vs Gokarna",
          "Packing list for Leh-Ladakh",
          "Local food in Jaipur",
        ]}
      />
    </div>
  );
}
