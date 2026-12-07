"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseIcon,
  CloseIcon,
  MapPinIcon,
  MenuIcon,
  MessageSquareIcon,
  PlusIcon,
  SettingsIcon,
} from "../icons";
import { PageReveal } from "./PageReveal";

const sidebarLinks = [
  { label: "Explore", href: "/explore", icon: MapPinIcon },
  { label: "Plan a Trip", href: "/plan", icon: PlusIcon },
  { label: "My Plans", href: "/trips", icon: BriefcaseIcon },
  { label: "AI Travel Guide", href: "/guide", icon: MessageSquareIcon },
  { label: "Settings", href: "/settings", icon: SettingsIcon },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onToggle = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen((prev) => !prev);
      } else {
        setDrawerOpen((prev) => !prev);
      }
    };
    window.addEventListener("tb-toggle-sidebar", onToggle);
    return () => window.removeEventListener("tb-toggle-sidebar", onToggle);
  }, []);

  const isActive = (href: string) => {
    if (href === "/trips") return pathname.startsWith("/trips");
    return pathname.startsWith(href);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="lg:hidden h-14 px-4 flex items-center justify-end border-b border-border-warm">
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="p-1.5 rounded-lg text-[#53727E] hover:text-navy"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Dashboard">
        {sidebarLinks.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-forest text-white shadow-xs"
                  : "text-[#53727E] hover:bg-sand/70 hover:text-navy"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border-warm">
        <Link
          href="/settings"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-cream transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-navy text-white text-xs font-semibold flex items-center justify-center shrink-0">
            AM
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-navy truncate">Aarav Mehta</p>
            <p className="text-xs text-[#53727E] truncate">New Delhi · INR</p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 bg-white border-border-warm sticky top-0 h-screen pt-16 overflow-hidden transition-all duration-300 ease-in-out ${
          sidebarOpen ? "w-64 border-r opacity-100" : "w-0 border-r-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="w-64 h-full">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-navy/40 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="w-68 h-full bg-white border-r border-border-warm"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 mt-16 h-14 bg-white/95 backdrop-blur-md border-b border-border-warm px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            className="p-2 -ml-2 rounded-xl text-navy hover:bg-cream cursor-pointer"
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <Link href="/explore" className="font-heading font-bold text-navy text-base">
            TravelBuddy
          </Link>
          <Link
            href="/plan"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-forest text-white"
          >
            + Plan
          </Link>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 lg:pt-24">
          <PageReveal>{children}</PageReveal>
        </main>
      </div>
    </div>
  );
}
