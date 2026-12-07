"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import AnimatedLoadingSkeleton, {
  SkeletonVariant,
} from "@/components/ui/animated-loading-skeleton";

function getVariantForPath(pathname: string): SkeletonVariant {
  if (pathname.startsWith("/explore")) return "explore";
  if (pathname.startsWith("/trips") || pathname.startsWith("/plan")) {
    return "itinerary";
  }
  return "editorial";
}

export function PageReveal({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prevPath = useRef(pathname);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      setTransitioning(true);
      const timer = window.setTimeout(() => {
        setTransitioning(false);
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [pathname]);

  if (transitioning) {
    return (
      <div className="py-2">
        <AnimatedLoadingSkeleton variant={getVariantForPath(pathname)} />
      </div>
    );
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
