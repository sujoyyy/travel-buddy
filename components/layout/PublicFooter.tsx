"use client";

import React from "react";
import RidgelineDitherFooter from "@/components/ui/ridgeline-dither-footer";

export function PublicFooter() {
  return (
    <RidgelineDitherFooter
      name="TravelBuddy"
      brandHref="/"
      tagline="Your personal AI travel companion. Thoughtful itineraries, realistic budgets, and local insights crafted for journeys across India."
      seed={23}
      ridges={6}
      maxWidth="100%"
      height="720px"
      sceneMinHeight="320px"
      className="tb-full-footer"
      fontFamily='"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif'
      monoFamily='"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif'
      palette={{
        paper: "#F4F9F9",
        ink: "#124E66",
        muted: "#53727E",
        line: "#C7E0E2",
        heart: "#F4A261",
        tones: [
          "#F4F9F9",
          "#D8EFF0",
          "#A6D6DC",
          "#68B5C0",
          "#2596A6",
          "#196C7E",
          "#124E66",
        ],
      }}
      columns={[
        {
          title: "Explore",
          links: [
            { label: "All Destinations", href: "/explore" },
            { label: "Jaipur Heritage", href: "/explore/jaipur" },
            { label: "Leh & Ladakh", href: "/explore/leh-ladakh" },
            { label: "Kerala Backwaters", href: "/explore/munnar-alleppey" },
          ],
        },
        {
          title: "Workspace",
          links: [
            { label: "Explore Destinations", href: "/explore" },
            { label: "Plan a Trip", href: "/plan" },
            { label: "My Plans", href: "/trips" },
            { label: "AI Travel Guide", href: "/guide" },
          ],
        },
        {
          title: "Company",
          links: [
            { label: "How It Works", href: "/how-it-works" },
            { label: "About TravelBuddy", href: "/about" },
            { label: "Login", href: "/login" },
            { label: "Create Account", href: "/signup" },
          ],
        },
      ]}
      socials={[
        { icon: "instagram", href: "https://instagram.com" },
        { icon: "x", href: "https://x.com" },
        { icon: "youtube", href: "https://youtube.com" },
      ]}
      copyright={`© ${new Date().getFullYear()} TravelBuddy. Crafted for thoughtful journeys.`}
      credit={null}
    />
  );
}
