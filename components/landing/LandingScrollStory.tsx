"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { CARD_SPECS } from "./assets";
import { PublicFooter } from "../layout/PublicFooter";
import { ArrowRightIcon } from "../icons";
import "./landing.css";

const HERO_LINES: string[][] = [
  ["Where", "your", "mood,"],
  ["becomes", "a", "map."],
];

type Pose = [number, number, number, number, number]; // [x, y, rot, scale, opacity]

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const eInOutCubic = (t: number) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export function LandingScrollStory() {
  const rootRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLElement>(null);

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const processWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const processSubRef = useRef<HTMLParagraphElement>(null);
  const processCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let isMobile = W < 820 && W < H * 1.1;
    let cw = 200;

    const computeScale = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      isMobile = W < 820 && W < H * 1.1;

      const n = isMobile
        ? Math.min(1, W / 560)
        : Math.min(1.25, Math.max(0.62, W / 1440));
      const pfs = isMobile
        ? Math.min(W * 0.16, 67)
        : Math.min(W * 0.096, H * 0.156);
      cw = isMobile
        ? Math.min(W * 0.3, H * 0.2)
        : Math.min(W / 1440, H / 780) * 218;

      root.style.setProperty("--n", `${n}px`);
      root.style.setProperty("--pfs", `${pfs}px`);
      root.style.setProperty("--cw", `${cw}`);
    };

    computeScale();

    const stepAngle = (R: number) =>
      2 * Math.asin(Math.min(0.95, (1.05 * cw) / (2 * R)));

    const getWheelPose = (i: number, wheelRot: number): Pose => {
      const R = isMobile ? W * 1.2 : (900 * W) / 1440;
      const step = stepAngle(R);
      const rawSlot = (((i + wheelRot) % 12) + 12) % 12;
      const slot = rawSlot - 5.5;
      const theta = slot * step;
      const deg = (theta * 180) / Math.PI;
      const cx = W * 0.5;
      const cy = (isMobile ? H * 0.78 : H * 0.84) + R;
      const x = cx + R * Math.sin(theta);
      const y = cy - R * Math.cos(theta);
      // Smooth edge fade outside +/-56deg so wrapping happens invisibly below screen
      const vis = clamp((64 - Math.abs(deg)) / 8, 0, 1);
      return [x, y, deg, 1, vis];
    };

    const getScatterPose = (i: number): Pose => {
      const desktopPts: [number, number, number][] = [
        [0.08, 0.35, -18],
        [0.18, 0.84, -12],
        [0.82, 0.84, 14],
        [0.37, 0.88, -7],
        [0.92, 0.34, 16],
        [0.63, 0.88, 9],
        [0.1, 0.64, -10],
        [0.9, 0.64, 11],
        [0.06, 0.92, 12],
        [0.94, 0.92, -13],
        [0.5, 0.96, -3],
        [0.26, 0.95, 7],
      ];
      const mobilePts: [number, number, number][] = [
        [0.08, 0.66, -18],
        [0.44, 0.74, 10],
        [0.92, 0.66, 16],
        [0.2, 0.9, -12],
        [0.76, 0.9, 11],
        [0.52, 0.96, -5],
        [0.08, 0.84, 14],
        [0.92, 0.84, -14],
        [0.32, 0.78, -8],
        [0.68, 0.78, 8],
        [0.14, 0.98, 6],
        [0.86, 0.98, -6],
      ];
      const pts = isMobile ? mobilePts : desktopPts;
      const [fx, fy, rot] = pts[i % pts.length];
      return [W * fx, H * fy, rot, 1, 1];
    };

    if (reducedMotion) {
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const pose = getWheelPose(i, 0);
        el.style.transform = `translate3d(${pose[0]}px, ${pose[1]}px, 0) rotate(${pose[2]}deg) scale(${pose[3]})`;
        el.style.opacity = `${pose[4]}`;
      });
      window.addEventListener("resize", computeScale);
      return () => window.removeEventListener("resize", computeScale);
    }

    // Smooth scrolling (desktop fine pointer only)
    let ty = window.scrollY;
    let sy = window.scrollY;
    let wheelTimer: number | null = null;
    let wheelActive = false;

    const onWheel = (e: WheelEvent) => {
      if (!finePointer) return;
      e.preventDefault();
      const mult = e.deltaMode === 1 ? 32 : 1;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      ty = clamp(ty + e.deltaY * mult * 0.75, 0, maxScroll);
      window.scrollTo(0, ty);
      wheelActive = true;
      if (wheelTimer) window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        wheelActive = false;
      }, 250);
    };

    if (finePointer) {
      window.addEventListener("wheel", onWheel, { passive: false });
    }

    const onResize = () => computeScale();
    window.addEventListener("resize", onResize);

    const loadStart = performance.now();
    let scatterMix = 0; // smoothed scatter progress [0..1]
    let autoWheelRot = 0;
    let rafId = 0;
    let lastFrame = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastFrame);
      lastFrame = now;
      const t = (now - loadStart) / 1000;

      const realY = window.scrollY;
      if (!wheelActive) {
        ty = realY;
      }
      if (finePointer) {
        const sk = 1 - Math.pow(1 - 0.08, dt / 16.67);
        sy += (ty - sy) * sk;
        if (Math.abs(ty - sy) < 0.25) sy = ty;
      } else {
        sy = realY;
      }

      // 1. Hero text crisp reveal
      const pt = Math.max(0, t - 0.06);
      processWordRefs.current.forEach((wEl, i) => {
        if (!wEl) return;
        const wu = eOutCubic((pt - i * 0.045) / 0.38);
        wEl.style.opacity = `${wu}`;
        wEl.style.transform = `translateY(${(1 - wu) * 0.35}em)`;
        wEl.style.filter = `blur(${(1 - wu) * 6}px)`;
      });
      if (processSubRef.current) {
        const su = eOutCubic((pt - 0.55) / 0.4);
        processSubRef.current.style.opacity = `${su}`;
        processSubRef.current.style.transform = `translateY(${(1 - su) * 8}px)`;
      }
      if (processCtaRef.current) {
        const cu = eOutCubic((pt - 0.68) / 0.4);
        processCtaRef.current.style.opacity = `${cu}`;
        processCtaRef.current.style.transform = `translateY(${(1 - cu) * 8}px)`;
      }

      // 3. Auto-revolving circular wheel + Scatter on scroll
      const storyEl = storyRef.current;
      const storyTop = storyEl ? storyEl.offsetTop : 0;
      const storyScrollable = storyEl ? Math.max(1, storyEl.offsetHeight - H) : 1;
      const p = clamp((sy - storyTop) / storyScrollable, 0, 1);

      const targetScatter = eInOutCubic(clamp(p / 0.85, 0, 1));
      const mk = 1 - Math.pow(1 - 0.085, dt / 16.67);
      scatterMix += (targetScatter - scatterMix) * mk;

      // Continuous automatic circular revolution; pauses cleanly while scattered
      const spinWeight = clamp(1 - scatterMix * 5, 0, 1);
      autoWheelRot -= (dt / 1000) * 0.42 * spinWeight;

      // Gentle entrance rise on initial page load (0 -> 0.65s)
      const introRise = eOutCubic(clamp(t / 0.65, 0, 1));
      const riseOffsetY = (1 - introRise) * (H * 0.28);

      for (let i = 0; i < 12; i++) {
        const wheel = getWheelPose(i, autoWheelRot);
        const scatter = getScatterPose(i);

        const x = lerp(wheel[0], scatter[0], scatterMix);
        const y = lerp(wheel[1] + riseOffsetY, scatter[1], scatterMix);
        const rot = lerp(wheel[2], scatter[2], scatterMix);
        const op = lerp(wheel[4] * introRise, scatter[4], scatterMix);

        const cardEl = cardRefs.current[i];
        if (cardEl) {
          cardEl.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(1)`;
          cardEl.style.opacity = `${clamp(op, 0, 1)}`;
          cardEl.style.filter = "none";
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      if (finePointer) {
        window.removeEventListener("wheel", onWheel);
      }
      if (wheelTimer) window.clearTimeout(wheelTimer);
    };
  }, []);

  return (
    <div ref={rootRef} className="tb-landing">
      {/* Revolving Circular Cards -> Scatter on Scroll -> Footer */}
      <section ref={storyRef} id="story" className="tb-story">
        <div className="tb-stage">
          {/* Crisp Starting Hero */}
          <div className="tb-process">
            <h1 className="tb-process-title">
              {HERO_LINES.map((line, lineIdx) => (
                <span
                  key={lineIdx}
                  className={`tb-process-line ${
                    lineIdx === 1 ? "tb-process-line-accent" : ""
                  }`}
                >
                  {line.map((word, wordIdx) => {
                    const flatIdx =
                      HERO_LINES.slice(0, lineIdx).reduce(
                        (acc, l) => acc + l.length,
                        0
                      ) + wordIdx;
                    return (
                      <span
                        key={`${word}-${flatIdx}`}
                        ref={(el) => {
                          processWordRefs.current[flatIdx] = el;
                        }}
                        className="tb-pw"
                      >
                        {word}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>

            <p ref={processSubRef} className="tb-process-sub">
              Turning travel concepts into realistic routes, budgets, and plans.
            </p>

            <div ref={processCtaRef} className="tb-process-cta-row">
              <Link href="/explore" className="tb-btn-explore">
                Start Exploring
              </Link>
              <Link href="/plan" className="tb-btn-plan">
                Plan a Trip <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 12 Cards Layer */}
          <div className="tb-cards" aria-hidden="true">
            {CARD_SPECS.map((card, i) => (
              <div
                key={card.label}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="tb-card"
                style={{
                  backgroundImage: `url("${card.bg}")`,
                  backgroundPosition: card.pos,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* TravelBuddy Footer with Soft Blur Transition */}
      <div className="tb-footer-wrap">
        <div className="tb-footer-blur-cap" aria-hidden="true" />
        <PublicFooter />
      </div>
    </div>
  );
}
