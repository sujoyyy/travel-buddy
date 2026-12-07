"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AnimatedBorder } from "@/components/ui/animated-border";
import { CompassIcon } from "@/components/icons";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("aarav.mehta@example.in");
  const [password, setPassword] = useState("••••••••");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email and password.");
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
          Welcome back
        </h1>
        <p className="text-sm text-[#53727E] mt-1">
          Sign in to access your trips, budgets, and AI Travel Guide.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-navy mb-1.5"
            >
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.in"
              className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-navy"
              >
                Password
              </label>
              <span className="text-xs text-forest">Demo account pre-filled</span>
            </div>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-border-warm bg-cream/40 px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:border-forest"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
            Sign In to Dashboard
          </Button>
        </form>

        <p className="text-xs text-center text-[#53727E] mt-6">
          New to TravelBuddy?{" "}
          <Link href="/signup" className="font-semibold text-forest hover:underline">
            Create a free account
          </Link>
        </p>
      </AnimatedBorder>
    </div>
  );
}
