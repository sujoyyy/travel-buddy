"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { getTripById } from "@/lib/mock-data/getTrip";
import { ChecklistItem } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { AnimatedBorder } from "@/components/ui/animated-border";
import { CheckIcon, PlusIcon, TrashIcon } from "@/components/icons";

const CHECKLIST_CATEGORIES: ("All" | ChecklistItem["category"])[] = [
  "All",
  "Documents",
  "Packing",
  "Bookings",
  "Health & Essentials",
];

export default function TripChecklistPage() {
  const params = useParams<{ id: string }>();
  const trip = getTripById(params.id);

  const [items, setItems] = useState<ChecklistItem[]>(trip?.checklist ?? []);
  const [categoryFilter, setCategoryFilter] =
    useState<(typeof CHECKLIST_CATEGORIES)[number]>("All");
  const [newLabel, setNewLabel] = useState("");
  const [newCategory, setNewCategory] =
    useState<ChecklistItem["category"]>("Packing");

  if (!trip) return null;

  const completedCount = items.filter((i) => i.completed).length;
  const pct =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const visibleItems =
    categoryFilter === "All"
      ? items
      : items.filter((i) => i.category === categoryFilter);

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    setItems((prev) => [
      ...prev,
      {
        id: `chk-${Date.now()}`,
        label: trimmed,
        category: newCategory,
        completed: false,
      },
    ]);
    setNewLabel("");
  };

  return (
    <div className="space-y-6">
      {/* Progress Card */}
      <AnimatedBorder className="rounded-xl" contentClassName="p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading text-xl font-bold text-navy">
            Travel Checklist
          </h2>
          <span className="text-sm font-semibold text-forest">
            {completedCount} of {items.length} completed ({pct}%)
          </span>
        </div>
        <div className="h-2.5 w-full rounded-sm bg-sand overflow-hidden">
          <div
            className="h-full rounded-sm bg-forest transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </AnimatedBorder>

      {/* Add Item Form */}
      <form
        onSubmit={addItem}
        className="rounded-2xl bg-white border border-border-warm p-4 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Add a packing item, booking reminder, or document..."
          className="flex-1 rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
        />
        <select
          value={newCategory}
          onChange={(e) =>
            setNewCategory(e.target.value as ChecklistItem["category"])
          }
          className="rounded-xl border border-border-warm bg-cream/40 px-3 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
        >
          <option value="Documents">Documents</option>
          <option value="Packing">Packing</option>
          <option value="Bookings">Bookings</option>
          <option value="Health & Essentials">Health &amp; Essentials</option>
        </select>
        <Button type="submit" variant="primary" size="md">
          <PlusIcon className="w-4 h-4" />
          Add Item
        </Button>
      </form>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CHECKLIST_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
              categoryFilter === cat
                ? "bg-navy text-white"
                : "bg-white border border-border-warm text-[#53727E]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Checklist Items */}
      <AnimatedBorder className="rounded-xl" contentClassName="divide-y divide-border-warm">
        {visibleItems.map((item) => (
          <div
            key={item.id}
            className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-cream/50 transition-colors"
          >
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              className="flex items-center gap-3.5 text-left flex-1 cursor-pointer"
            >
              <span
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  item.completed
                    ? "bg-forest border-forest text-white"
                    : "border-border-warm bg-white"
                }`}
              >
                {item.completed && <CheckIcon className="w-3.5 h-3.5" />}
              </span>
              <div>
                <p
                  className={`text-sm font-medium ${
                    item.completed
                      ? "line-through text-[#53727E]"
                      : "text-navy"
                  }`}
                >
                  {item.label}
                </p>
                <span className="text-[11px] text-[#53727E]">
                  {item.category}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setItems((prev) => prev.filter((i) => i.id !== item.id))
              }
              aria-label={`Delete ${item.label}`}
              className="p-1.5 rounded-lg text-[#53727E] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        ))}
      </AnimatedBorder>
    </div>
  );
}
