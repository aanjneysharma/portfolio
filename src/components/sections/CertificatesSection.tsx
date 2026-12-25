"use client";

import { motion } from "framer-motion";
import { Award, MapPin } from "lucide-react";
import { certificates } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";

export default function CertificatesSection() {
  return (
    <section
      id="certificates"
      className="relative py-20 sm:py-24 border-t border-[var(--color-border)]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          index="06"
          eyebrow="Achievements & Credentials"
          title="Certificates & Presentations"
          subtitle="Verified courses, workshops, internships, and public project presentation."
        />

        {/* Highlight Banner: flat monochrome surface, 6px radius */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="mb-6 rounded-[6px] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-fg)] shrink-0">
              <MapPin className="w-4 h-4" />
            </span>
            <div>
              <p className="font-mono-hud text-[11px] uppercase tracking-[0.16em] text-[var(--color-muted)]">
                Key Achievement · May 2025
              </p>
              <h3 className="text-base sm:text-lg font-medium text-[var(--color-fg)] mt-0.5">
                Presented Arduino-Based Alert System at Rajasthan International Centre, Jaipur
              </h3>
            </div>
          </div>
          <span className="font-mono-hud text-xs text-[var(--color-fg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-3 py-1 rounded-[6px] self-start sm:self-center whitespace-nowrap">
            RIC Jaipur
          </span>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {certificates.map((cert, idx) => (
            <motion.article
              key={`${cert.title}-${idx}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="hud-card p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono-hud text-[10px] uppercase tracking-wider text-[var(--color-accent)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-2.5 py-0.5 rounded-[6px]">
                    {cert.category}
                  </span>
                  <span className="font-mono-hud text-[11px] text-[var(--color-subtle)]">
                    {cert.date}
                  </span>
                </div>

                <div className="flex items-start gap-2.5">
                  <Award className="w-4 h-4 text-[var(--color-fg)] mt-0.5 shrink-0" />
                  <h3 className="text-sm sm:text-[15px] font-medium text-[var(--color-fg)] leading-snug">
                    {cert.title}
                  </h3>
                </div>
                <p className="text-xs text-[var(--color-muted)] mt-2 pl-6.5">
                  {cert.issuer}
                </p>
              </div>

              {cert.details && (
                <p className="mt-3 pt-3 border-t border-[var(--color-border)] text-xs text-[var(--color-subtle)] leading-relaxed">
                  {cert.details}
                </p>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
