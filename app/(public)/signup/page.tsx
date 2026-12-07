"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AnimatedBorder } from "@/components/ui/animated-border";
import { CompassIcon } from "@/components/icons";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [homeCity, setHomeCity] = useState("Bengaluru");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Please enter your name, email, and a password (min 6 characters).");
      return;
    }
    setError("");
    router.push("/explore");
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <AnimatedBorder className="w-full max-w-md rounded-xl" contentClassName="p-7 sm:p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center">
            <CompassIcon className="w-5 h-5" />
          </div>
          <span className="font-heading font-bold text-navy text-lg">
            TravelBuddy
          </span>
        </div>

        <h1 className="font-heading text-2xl font-bold text-navy">
          Create your account
        </h1>
        <p className="text-sm text-[#53727E] mt-1">
          Start planning personalized trips across India in minutes.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="signup-name" className="block text-xs font-semibold text-navy mb-1.5">
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ananya Sharma"
              className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="signup-city" className="block text-xs font-semibold text-navy mb-1.5">
              Home City
            </label>
            <input
              id="signup-city"
              type="text"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              placeholder="e.g., Mumbai, Delhi, Bengaluru"
              className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-xs font-semibold text-navy mb-1.5">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.in"
              className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-xs font-semibold text-navy mb-1.5">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
            Get Started
          </Button>
        </form>

        <p className="text-xs text-center text-[#53727E] mt-6">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-forest hover:underline">
            Sign in
          </Link>
        </p>
      </AnimatedBorder>
    </div>
  );
}
