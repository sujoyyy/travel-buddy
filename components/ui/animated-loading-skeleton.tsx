"use client";

import React, { useEffect, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { Compass, Search } from "lucide-react";

export type SkeletonVariant = "explore" | "itinerary" | "editorial";

interface AnimatedLoadingSkeletonProps {
  variant?: SkeletonVariant;
  label?: string;
}

const shimmerTransition = {
  duration: 1.5,
  repeat: Infinity,
  ease: "easeInOut" as const,
};

const cardVariants = {
  hidden: { y: 12, opacity: 0 },
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: { delay: i * 0.06, duration: 0.28 },
  }),
};

export default function AnimatedLoadingSkeleton({
  variant = "explore",
  label,
}: AnimatedLoadingSkeletonProps) {
  const [windowWidth, setWindowWidth] = useState(0);
  const controls = useAnimation();

  useEffect(() => {
    setWindowWidth(window.innerWidth);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const cols =
      variant === "itinerary"
        ? 1
        : variant === "editorial"
        ? windowWidth >= 768
          ? 2
          : 1
        : windowWidth >= 1024
        ? 3
        : windowWidth >= 640
        ? 2
        : 1;

    const positions =
      cols === 1
        ? [
            { x: 24, y: 32 },
            { x: 140, y: 120 },
            { x: 60, y: 210 },
            { x: 24, y: 32 },
          ]
        : cols === 2
        ? [
            { x: 36, y: 40 },
            { x: 290, y: 50 },
            { x: 260, y: 210 },
            { x: 36, y: 40 },
          ]
        : [
            { x: 40, y: 50 },
            { x: 310, y: 60 },
            { x: 560, y: 50 },
            { x: 280, y: 260 },
            { x: 40, y: 50 },
          ];

    controls.start({
      x: positions.map((p) => p.x),
      y: positions.map((p) => p.y),
      transition: {
        duration: positions.length * 1.4,
        repeat: Infinity,
        ease: [0.4, 0, 0.2, 1],
        times: positions.map((_, i) => i / (positions.length - 1)),
      },
    });
  }, [windowWidth, variant, controls]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="relative w-full space-y-6 font-sans"
      aria-busy="true"
      aria-label={label || "Loading content"}
    >
      {/* Traveling Scanner Icon */}
      <motion.div
        className="absolute z-10 pointer-events-none"
        animate={controls}
        style={{ left: 16, top: 64 }}
      >
        <motion.div
          className="p-2.5 rounded-lg bg-white/95 border border-border-warm shadow-sm text-[#124E66]"
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        >
          {variant === "itinerary" ? (
            <Compass className="w-4 h-4 text-[#F4A261]" />
          ) : (
            <Search className="w-4 h-4 text-[#2596A6]" />
          )}
        </motion.div>
      </motion.div>

      {variant === "explore" && (
        <>
          {/* Mirrors Explore Header + Search */}
          <div className="space-y-4">
            <div className="h-9 w-64 rounded bg-[#D8EFF0]" />
            <div className="h-11 max-w-xl rounded-xl bg-white border border-border-warm" />
          </div>

          {/* Mirrors WorkflowBuilderCard Destination Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                custom={i}
                className="rounded-xl bg-white border border-border-warm overflow-hidden"
              >
                <motion.div
                  className="h-44 w-full bg-[#D8EFF0]"
                  animate={{ background: ["#F4F9F9", "#D8EFF0", "#F4F9F9"] }}
                  transition={shimmerTransition}
                />
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-36 rounded bg-[#ECEEF4]" />
                    <div className="h-7 w-7 rounded-lg bg-[#ECEEF4]" />
                  </div>
                  <div className="h-5 w-40 rounded bg-[#E4E7F0]" />
                  <div className="h-3 w-24 rounded bg-[#ECEEF4]" />
                </div>
                <div className="border-t border-border-warm p-4 flex items-center justify-between">
                  <div className="h-3.5 w-20 rounded bg-[#ECEEF4]" />
                  <div className="flex gap-2">
                    <div className="h-7 w-7 rounded-lg bg-[#ECEEF4]" />
                    <div className="h-7 w-7 rounded-lg bg-[#ECEEF4]" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {variant === "itinerary" && (
        <div className="space-y-5">
          {/* Mirrors Trip / Itinerary Header + Day Cards */}
          <div className="rounded-xl bg-white border border-border-warm p-5 space-y-2">
            <div className="h-3.5 w-28 rounded bg-[#ECEEF4]" />
            <div className="h-7 w-64 rounded bg-[#E4E7F0]" />
            <div className="h-4 w-80 max-w-full rounded bg-[#ECEEF4]" />
          </div>

          {[0, 1].map((day) => (
            <motion.div
              key={day}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              custom={day}
              className="rounded-xl bg-white border border-border-warm p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-border-warm pb-4">
                <div className="space-y-2">
                  <div className="h-5 w-20 rounded-md bg-[#E4E7F0]" />
                  <div className="h-5 w-52 rounded bg-[#ECEEF4]" />
                </div>
                <div className="h-4 w-44 rounded bg-[#ECEEF4] hidden sm:block" />
              </div>
              {[0, 1].map((act) => (
                <motion.div
                  key={act}
                  className="rounded-xl bg-[#F7FAFB] border border-border-warm p-4 space-y-2"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={shimmerTransition}
                >
                  <div className="h-3 w-28 rounded bg-[#E4E7F0]" />
                  <div className="h-4 w-64 max-w-full rounded bg-[#ECEEF4]" />
                  <div className="h-3 w-48 max-w-full rounded bg-[#ECEEF4]" />
                </motion.div>
              ))}
            </motion.div>
          ))}
        </div>
      )}

      {variant === "editorial" && (
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="space-y-3 max-w-2xl">
            <div className="h-4 w-28 rounded bg-[#ECEEF4]" />
            <div className="h-10 w-full rounded bg-[#E4E7F0]" />
            <div className="h-4 w-4/5 rounded bg-[#ECEEF4]" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                custom={i}
                className="rounded-xl bg-white border border-border-warm p-6 space-y-3"
              >
                <div className="h-5 w-5 rounded bg-[#E4E7F0]" />
                <div className="h-5 w-48 rounded bg-[#E4E7F0]" />
                <motion.div
                  className="h-14 w-full rounded bg-[#ECEEF4]"
                  animate={{ background: ["#F2F4F8", "#E4E7F0", "#F2F4F8"] }}
                  transition={shimmerTransition}
                />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
