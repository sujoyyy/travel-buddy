"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CompassIcon, MenuIcon, CloseIcon } from "../icons";
import { Button } from "../ui/Button";

const navLinks = [
  { label: "Home", href: "/explore" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About", href: "/about" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-border-warm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center shadow-xs group-hover:bg-forest-light transition-colors">
            <CompassIcon className="w-5 h-5" />
          </div>
          <span className="font-heading text-lg font-bold tracking-tight text-navy">
            TravelBuddy
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {navLinks.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active ? "text-forest" : "text-[#53727E] hover:text-navy"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-navy hover:text-forest px-3 py-2 transition-colors"
          >
            Login
          </Link>
          <Button href="/signup" variant="primary" size="sm">
            Get Started
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="md:hidden p-2 rounded-xl text-navy hover:bg-sand/70 transition-colors cursor-pointer"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border-warm bg-white px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-navy hover:bg-cream"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-border-warm flex flex-col gap-2">
            <Button
              href="/login"
              variant="outline"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              Login
            </Button>
            <Button
              href="/signup"
              variant="primary"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
