"use client";

import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { education } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import HorizontalShowcase from "@/components/ui/HorizontalShowcase";

export default function EducationSection() {
  return (
    <section
      id="education"
      className="relative border-t border-[var(--color-border)] py-16 sm:py-0"
    >
      <HorizontalShowcase
        ariaLabel="Education milestones"
        heading={
          <SectionHeading
            index="02"
            eyebrow="Qualifications"
            title="Education & Academic Path"
            subtitle="A steady progression from IT fundamentals and diploma engineering to my B.Tech in Computer Science."
          />
        }
      >
        {education.map((item, idx) => (
          <motion.article
            key={`${item.degree}-${idx}`}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="shrink-0 w-[85vw] sm:w-[400px] md:w-[420px] hud-card p-6 flex flex-col justify-between relative"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-fg)]">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <div className="flex items-center gap-2">
                  {item.status === "current" && (
                    <span className="font-mono-hud text-[11px] font-medium text-[var(--color-fg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-2.5 py-0.5 rounded-[6px]">
                      Pursuing
                    </span>
                  )}
                  <span className="font-mono-hud text-[11px] text-[var(--color-subtle)]">
                    {item.period}
                  </span>
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-medium text-[var(--color-fg)] leading-snug">
                {item.degree}
              </h3>
              <p className="text-sm text-[var(--color-accent)] mt-1.5">
                {item.institution}
              </p>
              <p className="font-mono-hud text-[11px] text-[var(--color-subtle)] mt-0.5">
                {item.location}
              </p>

              {item.highlight && (
                <p className="mt-4 text-sm text-[var(--color-muted)] leading-relaxed">
                  {item.highlight}
                </p>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-2">
              <span className="font-mono-hud text-[10px] uppercase tracking-[0.18em] text-[var(--color-subtle)]">
                0{idx + 1} / 0{education.length}
              </span>
              {item.score && (
                <span className="font-mono-hud text-xs font-medium text-[var(--color-fg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-3 py-1 rounded-[6px]">
                  {item.score}
                </span>
              )}
            </div>
          </motion.article>
        ))}
      </HorizontalShowcase>
    </section>
  );
}
