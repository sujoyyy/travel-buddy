"use client";

import React, { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { getTripById } from "@/lib/mock-data/getTrip";
import { BudgetExpense } from "@/lib/types";
import { BudgetCard } from "@/components/cards/BudgetCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { AnimatedBorder } from "@/components/ui/animated-border";
import { PlusIcon, TrashIcon } from "@/components/icons";

const CATEGORIES: BudgetExpense["category"][] = [
  "Stay",
  "Transport",
  "Food",
  "Activities",
  "Shopping",
];

export default function TripBudgetPage() {
  const params = useParams<{ id: string }>();
  const trip = getTripById(params.id);

  const [expenses, setExpenses] = useState<BudgetExpense[]>(
    trip?.expenses ?? []
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<BudgetExpense["category"]>("Food");
  const [amount, setAmount] = useState("");

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const categoryTotals = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      category: cat,
      amount: expenses
        .filter((e) => e.category === cat)
        .reduce((s, e) => s + e.amount, 0),
    }));
  }, [expenses]);

  if (!trip) return null;

  const remaining = trip.totalBudget - totalSpent;

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!title.trim() || !amt || amt <= 0) return;

    const newExp: BudgetExpense = {
      id: `exp-${Date.now()}`,
      title: title.trim(),
      category,
      amount: amt,
      date: "Today",
      paidBy: "Aarav",
    };
    setExpenses((prev) => [newExp, ...prev]);
    setTitle("");
    setAmount("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-navy">
            Budget &amp; Expense Tracker
          </h2>
          <p className="text-sm text-[#53727E]">
            Add mock expenses to see category charts and remaining budget update
            live.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} variant="primary" size="md">
          <PlusIcon className="w-4 h-4" />
          Add Expense
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BudgetCard label="Planned Budget" amount={trip.totalBudget} accent="navy" />
        <BudgetCard label="Total Spent" amount={totalSpent} accent="forest" />
        <BudgetCard
          label={remaining >= 0 ? "Remaining" : "Over Budget"}
          amount={Math.abs(remaining)}
          subtitle={
            remaining >= 0 ? "Within planned limit" : "Consider adjusting stays/shopping"
          }
          accent="sand"
        />
      </div>

      {/* Category Breakdown Chart */}
      <AnimatedBorder className="rounded-xl" contentClassName="p-6 space-y-4">
        <h3 className="font-heading text-base font-bold text-navy">
          Spend by Category
        </h3>
        <div className="space-y-3.5">
          {categoryTotals.map((item) => {
            const pct =
              totalSpent > 0 ? Math.round((item.amount / totalSpent) * 100) : 0;
            return (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-navy">{item.category}</span>
                  <span className="text-[#53727E]">
                    ₹{item.amount.toLocaleString("en-IN")} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-sm bg-sand overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-forest transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </AnimatedBorder>

      {/* Expense List */}
      <AnimatedBorder className="rounded-xl" contentClassName="overflow-hidden">
        <div className="px-6 py-4 border-b border-border-warm flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-navy">
            Expenses ({expenses.length})
          </h3>
        </div>
        <div className="divide-y divide-border-warm">
          {expenses.map((exp) => (
            <div
              key={exp.id}
              className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-cream/50 transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-navy">{exp.title}</p>
                <p className="text-xs text-[#53727E] mt-0.5">
                  {exp.category} · {exp.date} · Paid by {exp.paidBy}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-heading font-semibold text-sm text-navy">
                  ₹{exp.amount.toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExpenses((prev) => prev.filter((e) => e.id !== exp.id))
                  }
                  aria-label={`Remove ${exp.title}`}
                  className="p-1.5 rounded-lg text-[#53727E] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </AnimatedBorder>

      {/* Add Expense Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Trip Expense"
        description="Log a stay, train ticket, meal, or activity cost."
      >
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1.5">
              Expense Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chokhi Dhani Dinner"
              required
              className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as BudgetExpense["category"])
                }
                className="w-full rounded-xl border border-border-warm bg-cream/40 px-3 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Amount (₹)
              </label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1500"
                required
                className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
