"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Check,
  Compass,
  Globe,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const ALL_INTERESTS = [
  "Heritage & Forts",
  "Local Street Food",
  "Scenic Trains",
  "Hidden Gems",
  "Himalayan Treks",
  "Coastal & Backwaters",
  "Wildlife Safaris",
  "Spiritual Retreats",
];

const STORAGE_KEY = "travelbuddy_user_settings_v1";

interface SettingsState {
  name: string;
  email: string;
  phone: string;
  homeCity: string;
  ageGroup: string;
  emergencyContact: string;
  accessibilityNotes: string;
  travelStyle: string;
  preferredTransport: string;
  stayPreference: string;
  dietaryPreference: string;
  interests: string[];
  currency: string;
  distanceUnit: string;
  language: string;
  tripReminders: boolean;
  weatherAlerts: boolean;
  budgetWarnings: boolean;
}

const DEFAULT_SETTINGS: SettingsState = {
  name: "",
  email: "",
  phone: "",
  homeCity: "",
  ageGroup: "",
  emergencyContact: "",
  accessibilityNotes: "",
  travelStyle: "Balanced",
  preferredTransport: "Train (IRCTC)",
  stayPreference: "Boutique Homestay",
  dietaryPreference: "No restriction",
  interests: [],
  currency: "INR (₹)",
  distanceUnit: "Kilometres (km)",
  language: "English",
  tripReminders: true,
  weatherAlerts: true,
  budgetWarnings: true,
};

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [savedNotice, setSavedNotice] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setForm({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      }
    } catch {
      // ignore storage read error
    }
  }, []);

  const updateField = <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleInterest = (item: string) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(item)
        ? prev.interests.filter((i) => i !== item)
        : [...prev.interests, item],
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore quota error
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleClearSavedPlaces = () => {
    try {
      window.localStorage.removeItem("travelbuddy_saved_places_v2");
      window.dispatchEvent(new Event("tb-saved-places-changed"));
      setClearedNotice(true);
      setTimeout(() => setClearedNotice(false), 3000);
    } catch {
      // ignore
    }
  };

  const initials = form.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
          className="text-4xl sm:text-[54px] leading-tight font-normal text-navy tracking-tight"
        >
          Settings &amp; Profile
        </h1>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D8EFF0] text-navy text-xs font-medium">
            <Check className="w-3.5 h-3.5 text-[#176B57]" />
            Preferences saved
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Card 1: Profile Photo & Personal Details */}
        <section className="rounded-2xl bg-white border border-border-warm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-border-warm">
            <div className="w-20 h-20 rounded-2xl bg-[#D8EFF0] border border-border-warm flex items-center justify-center text-navy shrink-0">
              {initials ? (
                <span className="font-heading text-2xl font-bold">{initials}</span>
              ) : (
                <User className="w-9 h-9 text-[#124E66]" />
              )}
            </div>
            <div>
              <h2 className="font-heading text-xl font-normal text-navy">
                {form.name || "Your Traveller Profile"}
              </h2>
              <p className="text-xs sm:text-sm text-[#53727E] mt-0.5">
                Used to tailor routes, stay recommendations, and local transport advice.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Full name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Email address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Phone number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Default home city
              </label>
              <input
                type="text"
                value={form.homeCity}
                onChange={(e) => updateField("homeCity", e.target.value)}
                placeholder="e.g., Kolkata, Bengaluru"
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Age group
              </label>
              <select
                value={form.ageGroup}
                onChange={(e) => updateField("ageGroup", e.target.value)}
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              >
                <option value="">Select age group</option>
                <option value="18-25">18 – 25</option>
                <option value="26-35">26 – 35</option>
                <option value="36-50">36 – 50</option>
                <option value="50+">50+</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Emergency contact
              </label>
              <input
                type="text"
                value={form.emergencyContact}
                onChange={(e) => updateField("emergencyContact", e.target.value)}
                placeholder="Name & phone"
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Accessibility or mobility notes
              </label>
              <input
                type="text"
                value={form.accessibilityNotes}
                onChange={(e) => updateField("accessibilityNotes", e.target.value)}
                placeholder="e.g., Minimal stairs, senior-friendly pace, ground floor stays"
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              />
            </div>
          </div>
        </section>

        {/* Card 2: Travel Preferences */}
        <section className="rounded-2xl bg-white border border-border-warm p-6 space-y-5">
          <h2 className="font-heading text-xl font-normal text-navy inline-flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#2596A6]" />
            Travel Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Travel pace
              </label>
              <select
                value={form.travelStyle}
                onChange={(e) => updateField("travelStyle", e.target.value)}
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              >
                <option value="Relaxed">Relaxed</option>
                <option value="Balanced">Balanced</option>
                <option value="Packed">Packed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Preferred transit
              </label>
              <select
                value={form.preferredTransport}
                onChange={(e) =>
                  updateField("preferredTransport", e.target.value)
                }
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              >
                <option value="Flight + Cab">Flight + Cab</option>
                <option value="Train (IRCTC)">Train (IRCTC)</option>
                <option value="Self-drive / Road Trip">Self-drive / Road Trip</option>
                <option value="Volvo / Bus">Volvo / Bus</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Preferred stay tier
              </label>
              <select
                value={form.stayPreference}
                onChange={(e) => updateField("stayPreference", e.target.value)}
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              >
                <option value="Hostel / Budget">Hostel / Budget</option>
                <option value="Boutique Homestay">Boutique Homestay</option>
                <option value="3-Star Hotel">3-Star Hotel</option>
                <option value="4-Star / Resort">4-Star / Resort</option>
                <option value="Luxury Heritage">Luxury Heritage</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#53727E] mb-1">
                Dietary preference
              </label>
              <select
                value={form.dietaryPreference}
                onChange={(e) =>
                  updateField("dietaryPreference", e.target.value)
                }
                className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
              >
                <option value="No restriction">No restriction</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Jain">Jain</option>
                <option value="Halal">Halal</option>
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#53727E] mb-2">
              Default trip interests
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_INTERESTS.map((item) => {
                const selected = form.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#D8EFF0] text-navy border-navy/25"
                        : "bg-white text-[#53727E] border-border-warm hover:text-navy"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Card 3: Website & Notification Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white border border-border-warm p-6 space-y-4">
            <h2 className="font-heading text-xl font-normal text-navy inline-flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#2596A6]" />
              Regional &amp; Display
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Display currency
                </label>
                <select
                  value={form.currency}
                  onChange={(e) => updateField("currency", e.target.value)}
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                >
                  <option value="INR (₹)">INR (₹) — Indian Rupee</option>
                  <option value="USD ($)">USD ($) — US Dollar</option>
                  <option value="EUR (€)">EUR (€) — Euro</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Distance units
                </label>
                <select
                  value={form.distanceUnit}
                  onChange={(e) => updateField("distanceUnit", e.target.value)}
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                >
                  <option value="Kilometres (km)">Kilometres (km)</option>
                  <option value="Miles (mi)">Miles (mi)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#53727E] mb-1">
                  Language
                </label>
                <select
                  value={form.language}
                  onChange={(e) => updateField("language", e.target.value)}
                  className="w-full rounded-lg border border-border-warm bg-white px-3 py-2 text-sm text-navy focus:outline-none focus:border-navy"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-border-warm p-6 space-y-4">
            <h2 className="font-heading text-xl font-normal text-navy inline-flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#2596A6]" />
              Alerts &amp; Planner Behaviour
            </h2>

            <div className="divide-y divide-border-warm/60 text-sm">
              <label className="flex items-center justify-between py-2.5 cursor-pointer">
                <span className="text-navy">Trip departure &amp; booking reminders</span>
                <input
                  type="checkbox"
                  checked={form.tripReminders}
                  onChange={(e) => updateField("tripReminders", e.target.checked)}
                  className="rounded border-border-warm text-navy focus:ring-navy"
                />
              </label>

              <label className="flex items-center justify-between py-2.5 cursor-pointer">
                <span className="text-navy">Weather &amp; seasonal route advisories</span>
                <input
                  type="checkbox"
                  checked={form.weatherAlerts}
                  onChange={(e) => updateField("weatherAlerts", e.target.checked)}
                  className="rounded border-border-warm text-navy focus:ring-navy"
                />
              </label>

              <label className="flex items-center justify-between py-2.5 cursor-pointer">
                <span className="text-navy">Highlight over-budget itinerary warnings</span>
                <input
                  type="checkbox"
                  checked={form.budgetWarnings}
                  onChange={(e) => updateField("budgetWarnings", e.target.checked)}
                  className="rounded border-border-warm text-navy focus:ring-navy"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Card 4: Data & Save Actions */}
        <section className="rounded-2xl bg-white border border-border-warm p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-4 h-4 text-[#53727E] shrink-0" />
            <div className="text-xs text-[#53727E]">
              Preferences are stored locally in your browser.
              {clearedNotice && (
                <span className="ml-2 font-medium text-[#176B57]">
                  Saved places cleared.
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearSavedPlaces}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear saved places
            </Button>
            <Button type="submit" variant="primary" size="md">
              Save preferences
            </Button>
          </div>
        </section>
      </form>
    </div>
  );
}
