"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu,
  MapPin,
  Plus,
  X,
  ArrowUpRight,
  Info,
  Github,
} from "lucide-react";
import { projects, profile, type ProjectItem } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import HorizontalShowcase from "@/components/ui/HorizontalShowcase";

export default function ProjectsSection() {
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <section
      id="projects"
      className="relative border-t border-[var(--color-border)] py-16 sm:py-0"
    >
      <HorizontalShowcase
        ariaLabel="Projects and presentations"
        heading={
          <SectionHeading
            index="04"
            eyebrow="Projects"
            title="Featured Work"
            subtitle="Focused on building honestly and learning from real demos. More web projects are on the way as I continue my B.Tech."
          />
        }
      >
        {projects.map((project, idx) => (
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="shrink-0 w-[88vw] sm:w-[580px] md:w-[700px] hud-card p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="inline-flex items-center gap-2 font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-fg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-3 py-1 rounded-[6px]">
                  <Cpu className="w-3.5 h-3.5" />
                  {project.status}
                </div>
                <span className="font-mono-hud text-xs text-[var(--color-subtle)]">
                  {project.date}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-[var(--color-fg)] leading-snug">
                {project.title}
              </h3>
              <p className="font-mono-hud text-xs text-[var(--color-muted)] mt-1.5">
                {project.subtitle}
              </p>

              {project.venue && (
                <div className="mt-4 inline-flex items-center gap-2 text-xs text-[var(--color-accent)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-1.5 rounded-[6px]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>Presented at {project.venue}</span>
                </div>
              )}

              <p className="mt-4 text-sm sm:text-[15px] text-[var(--color-muted)] leading-relaxed">
                {project.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="font-mono-hud text-xs text-[var(--color-accent)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-1 rounded-[6px]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setSelected(project)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-fg)] hover:text-[var(--color-muted)] transition-colors cursor-pointer"
              >
                Read Project Details
                <ArrowUpRight className="w-4 h-4" />
              </button>

              {project.companionNote && (
                <span className="inline-flex items-center gap-1.5 font-mono-hud text-[11px] text-[var(--color-subtle)]">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  Companion web app offline
                </span>
              )}
            </div>
          </motion.article>
        ))}

        {/* Upcoming project card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="shrink-0 w-[85vw] sm:w-[420px] md:w-[480px] rounded-[6px] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] p-6 sm:p-8 flex flex-col items-start justify-between"
        >
          <div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] mb-5">
              <Plus className="w-5 h-5" />
            </span>
            <p className="font-mono-hud text-[11px] uppercase tracking-[0.18em] text-[var(--color-subtle)]">
              In Progress
            </p>
            <h3 className="text-lg font-medium text-[var(--color-fg)] mt-2">
              Next projects coming soon
            </h3>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed mt-3">
              I&apos;m actively building full-stack projects with React, Node.js,
              and REST APIs. This space will keep growing as I ship them.
            </p>
          </div>

          <a
            href={profile.socials.github}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 font-mono-hud text-xs text-[var(--color-fg)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] px-3.5 py-2 rounded-[6px] transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            Follow on GitHub
          </a>
        </motion.div>
      </HorizontalShowcase>

      {/* Flat modal (no backdrop-filter, 6px radius) */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-[6px] border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                    {selected.date} · {selected.status}
                  </span>
                  <h3
                    id="project-modal-title"
                    className="text-xl font-semibold text-[var(--color-fg)] mt-1.5 leading-snug"
                  >
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close project details"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:border-[var(--color-border-strong)] transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selected.venue && (
                <div className="mt-4 inline-flex items-center gap-2 text-xs text-[var(--color-accent)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 rounded-[6px]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Presented at {selected.venue}</span>
                </div>
              )}

              <p className="mt-4 text-sm text-[var(--color-muted)] leading-relaxed">
                {selected.description}
              </p>

              <ul className="mt-5 space-y-2.5">
                {selected.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-[var(--color-accent)]"
                  >
                    <span className="w-1.5 h-1.5 bg-[var(--color-fg)] mt-2 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              {selected.companionNote && (
                <div className="mt-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-xs text-[var(--color-muted)] leading-relaxed flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{selected.companionNote}</span>
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                {selected.tech.map((t) => (
                  <span
                    key={t}
                    className="font-mono-hud text-xs text-[var(--color-accent)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 rounded-[6px]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
