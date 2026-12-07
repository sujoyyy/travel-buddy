import React from "react";
import { AnimatedBorder } from "../ui/animated-border";

interface BudgetCardProps {
  label: string;
  amount: number;
  subtitle?: string;
  accent?: "forest" | "navy" | "sand";
}

export function BudgetCard({
  label,
  amount,
  subtitle,
  accent = "navy",
}: BudgetCardProps) {
  const accentBorder =
    accent === "forest"
      ? "border-l-4 border-l-forest"
      : accent === "sand"
      ? "border-l-4 border-l-sand-accent"
      : "border-l-4 border-l-navy";

  return (
    <AnimatedBorder
      className="rounded-xl"
      contentClassName={`p-5 ${accentBorder}`}
    >
      <p className="text-xs font-medium text-[#53727E]">
        {label}
      </p>
      <p className="font-heading text-2xl font-bold text-navy mt-1">
        ₹{amount.toLocaleString("en-IN")}
      </p>
      {subtitle && <p className="text-xs text-[#53727E] mt-1">{subtitle}</p>}
    </AnimatedBorder>
  );
}
