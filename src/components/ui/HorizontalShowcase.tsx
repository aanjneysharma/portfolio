"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";

interface HorizontalShowcaseProps {
  children: ReactNode;
  ariaLabel: string;
  heading: ReactNode;
}

export default function HorizontalShowcase({
  children,
  ariaLabel,
  heading,
}: HorizontalShowcaseProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [maxShift, setMaxShift] = useState(0);
  const [enableStickyScroll, setEnableStickyScroll] = useState(true);

  useEffect(() => {
    const measure = () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isDesktopOrTablet = window.innerWidth >= 640;

      if (reducedMotion || !isDesktopOrTablet) {
        setEnableStickyScroll(false);
        setMaxShift(0);
        return;
      }

      const vp = viewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;

      const overflow = Math.max(0, tr.scrollWidth - vp.clientWidth);
      setMaxShift(overflow);
      setEnableStickyScroll(overflow > 12);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [children]);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.45,
  });

  const x = useTransform(smoothProgress, [0, 1], [0, -maxShift]);
  const barScaleX = useTransform(smoothProgress, [0, 1], [0.08, 1]);

  if (!enableStickyScroll) {
    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {heading}
        <div
          ref={viewportRef}
          role="region"
          aria-label={ariaLabel}
          className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div ref={trackRef} className="flex gap-5 w-max">
            {children}
          </div>
        </div>
      </div>
    );
  }

  const wrapperHeight = `calc(100svh + ${Math.round(maxShift * 1.15)}px)`;

  return (
    <div
      ref={wrapperRef}
      style={{ height: wrapperHeight }}
      className="relative"
    >
      <div className="sticky top-0 h-[100svh] flex flex-col justify-center pt-16 overflow-hidden">
        <div className="max-w-6xl mx-auto w-full px-5 sm:px-8">
          {heading}

          {/* Monochrome scroll-synced progress bar */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex-1 max-w-[240px] h-[2px] bg-[var(--color-border)] rounded-[6px] overflow-hidden">
              <motion.div
                style={{ scaleX: barScaleX, transformOrigin: "0% 50%" }}
                className="h-full w-full bg-[var(--color-fg)]"
              />
            </div>
            <span className="font-mono-hud text-[10px] uppercase tracking-[0.2em] text-[var(--color-subtle)]">
              scroll to advance
            </span>
          </div>

          <div
            ref={viewportRef}
            role="region"
            aria-label={ariaLabel}
            className="w-full overflow-visible"
          >
            <motion.div
              ref={trackRef}
              style={{ x }}
              className="flex gap-5 w-max will-change-transform"
            >
              {children}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
