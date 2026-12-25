"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { MapPin, GraduationCap, Languages, Sparkles, RotateCcw } from "lucide-react";
import { profile } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import ScrambleText from "@/components/hud/ScrambleText";

const ParticlePortraitCanvas = dynamic(
  () => import("@/components/canvas/ParticlePortraitCanvas"),
  { ssr: false }
);

export default function AboutSection() {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <section id="about" className="relative py-20 sm:py-28 overflow-x-clip border-t border-[var(--color-border)]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Interactive particle portrait */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="relative">
              <ParticlePortraitCanvas
                imageSrc={profile.portraitImage}
                alt={`Interactive particle portrait of ${profile.name}`}
                replayKey={replayKey}
              />
              <div className="relative z-10 mt-3 flex items-center justify-between gap-2 px-1 font-mono-hud text-[11px] text-[var(--color-subtle)]">
                <ScrambleText text={`${profile.name.toLowerCase()} · ${profile.location.toLowerCase()}`} />
                <button
                  type="button"
                  onClick={() => setReplayKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-fg)] transition-colors cursor-pointer shrink-0"
                  aria-label="Replay portrait particle assembly"
                >
                  <RotateCcw className="w-3 h-3" />
                  replay
                </button>
              </div>
            </div>
          </motion.div>

          {/* Bio & quick facts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <SectionHeading
              index="01"
              eyebrow="About"
              title="Honest builder, curious learner."
            />

            <div className="space-y-4 text-[var(--color-muted)] leading-relaxed text-[15px] sm:text-base">
              {profile.bio.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="hud-card p-4 flex items-start gap-3">
                <GraduationCap className="w-4 h-4 text-[var(--color-fg)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-subtle)]">
                    Current Degree
                  </p>
                  <p className="text-sm text-[var(--color-fg)] mt-0.5">
                    B.Tech CSE · JECRC Jaipur (2026–2028)
                  </p>
                </div>
              </div>

              <div className="hud-card p-4 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[var(--color-fg)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-subtle)]">
                    Location
                  </p>
                  <p className="text-sm text-[var(--color-fg)] mt-0.5">
                    {profile.location}
                  </p>
                </div>
              </div>

              <div className="hud-card p-4 flex items-start gap-3">
                <Languages className="w-4 h-4 text-[var(--color-fg)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-subtle)]">
                    Languages
                  </p>
                  <p className="text-sm text-[var(--color-fg)] mt-0.5">
                    {profile.languages.join(" · ")}
                  </p>
                </div>
              </div>

              <div className="hud-card p-4 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-[var(--color-fg)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-subtle)]">
                    Beyond Code
                  </p>
                  <p className="text-sm text-[var(--color-fg)] mt-0.5">
                    {profile.hobbies.join(" · ")}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
