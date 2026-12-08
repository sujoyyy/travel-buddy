"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, User, X } from "lucide-react";

const navLinks = [
  { label: "Explore", href: "/explore" },
  { label: "Plan a Trip", href: "/plan" },
  { label: "AI Travel Guide", href: "/guide" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About", href: "/about" },
];

export function SiteNavbar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        if (currentY <= 12) {
          setVisible(true);
        } else if (currentY > lastY.current + 6) {
          setVisible(false);
          setMobileOpen(false);
        } else if (currentY < lastY.current - 6) {
          setVisible(true);
        }
        lastY.current = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Persistent Top-Left Three-Line Toggle + Brand Logo (stays visible even when navbar hides) */}
      <div
        className={`fixed z-[55] flex items-center gap-2.5 transition-all duration-300 ${
          visible
            ? "top-0 left-0 h-16 pl-4"
            : "top-3 left-3 px-2 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-border-warm shadow-sm"
        }`}
      >
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("tb-toggle-sidebar"))}
          aria-label="Toggle sidebar"
          className={`p-2 rounded-lg transition-colors duration-300 cursor-pointer ${
            visible
              ? "text-white hover:bg-white/10"
              : "text-[#124E66] hover:bg-[#D8EFF0]"
          }`}
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          href="/"
          className={`flex items-center group transition-all duration-300 ease-in-out ${
            visible ? "gap-3" : "gap-0"
          }`}
        >
          <span
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors duration-300 ${
              visible
                ? "bg-white/10 border-white/15 text-white group-hover:bg-white/20"
                : "bg-[#124E66] border-[#124E66] text-white"
            }`}
          >
            <Compass className="w-5 h-5" />
          </span>
          <span
            className={`font-heading text-xl sm:text-2xl font-normal tracking-tight text-white overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
              visible ? "max-w-[160px] opacity-100" : "max-w-0 opacity-0"
            }`}
          >
            TravelBuddy
          </span>
        </Link>
      </div>

      {/* Sliding Dark Navbar Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-[#124E66] text-white border-b border-white/10 transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="w-full px-5 lg:px-6 h-16 flex items-center justify-between gap-4">
          {/* Spacer matching persistent toggle + logo */}
          <div className="w-52 lg:w-60 shrink-0" aria-hidden="true" />

          {/* Evenly Spaced Navigation Links */}
          <nav
            className="hidden md:flex flex-1 items-center justify-evenly px-4"
            aria-label="Primary"
          >
            {navLinks.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-white text-[#124E66] font-semibold shadow-xs"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right End: Profile Icon + Login */}
          <div className="flex items-center justify-end gap-3 shrink-0">
            <Link
              href="/login"
              className="hidden md:inline-flex items-center gap-2.5 text-sm font-medium text-white/90 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-white">
                <User className="w-4 h-4" />
              </span>
              <span>Login</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0D3A4C] px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-white/10">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/20 text-sm font-medium text-white hover:bg-white/10"
              >
                <User className="w-4 h-4" />
                <span>Login</span>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
