"use client";

import dynamic from "next/dynamic";
import { ArrowDown, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "@/data/portfolio";
import ScrambleText from "@/components/hud/ScrambleText";
import RippleButton from "@/components/ui/RippleButton";

const ParticleHeroCanvas = dynamic(
  () => import("@/components/canvas/ParticleHeroCanvas"),
  { ssr: false }
);

export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[var(--color-bg)] pt-16"
    >
      {/* Full-viewport monochrome particle name stage */}
      <ParticleHeroCanvas text={profile.particleName} />

      <h1 className="sr-only">
        {profile.name} — {profile.role}
      </h1>

      {/* Top HUD signal line */}
      <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-8 pt-6 sm:pt-8 flex items-center justify-between gap-4 pointer-events-none shrink-0">
        <div className="font-mono-hud text-[11px] uppercase tracking-[0.18em] text-[var(--color-muted)]">
          <ScrambleText text="jaipur, in · btech cse" />
        </div>
        <div className="hidden sm:block font-mono-hud text-[11px] tracking-[0.14em] text-[var(--color-subtle)]">
          <ScrambleText text="move cursor to interact" />
        </div>
      </div>

      {/* Clear spacer reserving the upper-middle band for the assembled particle name */}
      <div className="flex-1 min-h-[290px] sm:min-h-[360px] pointer-events-none" />

      {/* Bottom centered role, tagline & flat 6px buttons */}
      <div className="relative z-10 max-w-3xl mx-auto w-full px-5 sm:px-8 pb-10 sm:pb-12 pt-2 text-center shrink-0">
        <p className="font-mono-hud text-xs sm:text-sm tracking-[0.14em] uppercase text-[var(--color-fg)] mb-3">
          {profile.role}
        </p>
        <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-xl mx-auto leading-relaxed mb-6">
          {profile.tagline}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <RippleButton href="#projects" variant="primary">
            View My Work
            <ArrowDown className="w-4 h-4" />
          </RippleButton>
          <RippleButton href="#about" variant="secondary">
            About & Portrait
          </RippleButton>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:border-[var(--color-border-strong)] transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href={profile.socials.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:border-[var(--color-border-strong)] transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${profile.email}`}
            aria-label="Send email"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:border-[var(--color-border-strong)] transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
