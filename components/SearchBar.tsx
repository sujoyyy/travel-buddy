"use client";

import React from "react";
import { CloseIcon, SearchIcon } from "./icons";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  className?: string;
  buttonLabel?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search destinations, states, or experiences...",
  onSubmit,
  className = "",
  buttonLabel,
}: SearchBarProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex items-center bg-white border border-border-warm rounded-2xl shadow-xs focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/10 transition-all ${className}`}
    >
      <SearchIcon className="w-5 h-5 text-[#53727E] ml-4 shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent px-3 py-3 text-sm text-navy placeholder:text-[#53727E] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="p-1.5 mr-1 text-[#53727E] hover:text-navy rounded-lg cursor-pointer"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      )}
      {buttonLabel && (
        <button
          type="submit"
          className="mr-1.5 px-4 py-2 rounded-xl bg-forest text-white text-sm font-medium hover:bg-forest-light transition-colors shrink-0 cursor-pointer"
        >
          {buttonLabel}
        </button>
      )}
    </form>
  );
}
