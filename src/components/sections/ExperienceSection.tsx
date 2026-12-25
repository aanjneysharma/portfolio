"use client";

import { motion } from "framer-motion";
import { Briefcase } from "lucide-react";
import { experience } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import HorizontalShowcase from "@/components/ui/HorizontalShowcase";

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      className="relative border-t border-[var(--color-border)] py-16 sm:py-0"
    >
      <HorizontalShowcase
        ariaLabel="Experience and internships"
        heading={
          <SectionHeading
            index="03"
            eyebrow="Experience"
            title="Internships & Practical Training"
            subtitle="Hands-on exposure across modern JavaScript stacks, PHP/MySQL web apps, and Python programming."
          />
        }
      >
        {experience.map((item, idx) => (
          <motion.article
            key={`${item.organization}-${item.period}`}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="shrink-0 w-[85vw] sm:w-[410px] md:w-[440px] hud-card p-6 flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-fg)]">
                <Briefcase className="w-4 h-4" />
              </span>
              <span className="font-mono-hud text-[11px] text-[var(--color-subtle)]">
                {item.period}
              </span>
            </div>

            <h3 className="text-base font-medium text-[var(--color-fg)] leading-snug">
              {item.role}
            </h3>
            <p className="text-sm text-[var(--color-accent)] mt-1">
              {item.organization}
            </p>
            <p className="font-mono-hud text-[11px] text-[var(--color-subtle)] mt-0.5">
              {item.location}
            </p>

            <p className="text-sm text-[var(--color-muted)] leading-relaxed mt-4 flex-1">
              {item.summary}
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {item.tech.map((t) => (
                <span
                  key={t}
                  className="font-mono-hud text-[11px] text-[var(--color-accent)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-2.5 py-0.5 rounded-[6px]"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-2 font-mono-hud text-[10px] text-[var(--color-subtle)]">
              <span>
                0{idx + 1} / 0{experience.length}
              </span>
              {item.ref && <span>{item.ref}</span>}
            </div>
          </motion.article>
        ))}
      </HorizontalShowcase>
    </section>
  );
}
