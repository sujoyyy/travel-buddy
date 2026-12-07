"use client";

import { useCallback, useEffect, useState } from "react";

export function useInView<T extends Element>(
  options?: IntersectionObserverInit
): [(node: T | null) => void, boolean] {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(true);

  const ref = useCallback((el: T | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      {
        root: options?.root ?? null,
        rootMargin: options?.rootMargin ?? "0px",
        threshold: options?.threshold ?? 0,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [node, options?.root, options?.rootMargin, options?.threshold]);

  return [ref, inView];
}
