"use client";

import { useState } from "react";

interface GlitchShinyHeadingProps {
  text: string;
  className?: string;
}

export default function GlitchShinyHeading({
  text,
  className = "",
}: GlitchShinyHeadingProps) {
  const [glitchTick, setGlitchTick] = useState(0);

  const triggerGlitch = () => {
    setGlitchTick((k) => k + 1);
  };

  return (
    <h2
      onMouseEnter={triggerGlitch}
      className={`relative inline-block font-semibold tracking-tight ${className}`}
    >
      {/* Main animated monochrome shiny heading */}
      <span className="shiny-heading">{text}</span>

      {/* Brief micro-glitch echo layers triggered on hover */}
      {glitchTick > 0 && (
        <>
          <span
            key={`g1-${glitchTick}`}
            aria-hidden="true"
            className="glitch-layer-1 pointer-events-none absolute inset-0 text-[var(--color-fg)] select-none"
            style={{ clipPath: "inset(14% 0 58% 0)" }}
          >
            {text}
          </span>
          <span
            key={`g2-${glitchTick}`}
            aria-hidden="true"
            className="glitch-layer-2 pointer-events-none absolute inset-0 text-[var(--color-muted)] select-none"
            style={{ clipPath: "inset(56% 0 12% 0)" }}
          >
            {text}
          </span>
        </>
      )}
    </h2>
  );
}
