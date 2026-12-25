"use client";

import { motion } from "framer-motion";
import { skillGroups } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="relative py-20 sm:py-24 border-t border-[var(--color-border)]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          index="05"
          eyebrow="Skills"
          title="Tools & Technologies"
          subtitle="Technologies I've studied and used across internships, coursework, and hands-on workshops."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {skillGroups.map((group, idx) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="hud-card p-5 sm:p-6"
            >
              <h3 className="font-mono-hud text-xs uppercase tracking-[0.16em] text-[var(--color-muted)] mb-4">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="text-sm text-[var(--color-fg)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-1.5 rounded-[6px] hover:border-[var(--color-border-strong)] transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
