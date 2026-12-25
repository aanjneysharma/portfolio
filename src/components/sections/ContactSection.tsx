"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Copy,
  Check,
  Github,
  Linkedin,
  Send,
  ArrowUp,
} from "lucide-react";
import { profile } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import RippleButton from "@/components/ui/RippleButton";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore if clipboard blocked
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText("");

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorText("Please fill in your name, email, and message.");
      return;
    }

    if (profile.web3formsKey) {
      setStatus("sending");
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            access_key: profile.web3formsKey,
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
            subject: `Portfolio Inquiry from ${name.trim()}`,
          }),
        });
        if (!res.ok) throw new Error("Request failed");
        setStatus("sent");
        setName("");
        setEmail("");
        setMessage("");
      } catch {
        setStatus("error");
        setErrorText("Could not send right now. Please email me directly.");
      }
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setStatus("sent");
  };

  return (
    <section
      id="contact"
      className="relative py-20 sm:py-28 border-t border-[var(--color-border)]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          index="08"
          eyebrow="Contact"
          title="Let's Connect"
          subtitle="Open to internships, junior web development opportunities, collaborations, or simply a quick chat about tech."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="hud-card p-6">
              <p className="font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-subtle)]">
                Email
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="block text-base sm:text-lg font-medium text-[var(--color-fg)] hover:text-[var(--color-muted)] transition-colors mt-1 break-all"
              >
                {profile.email}
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="mt-4 inline-flex items-center gap-2 font-mono-hud text-xs text-[var(--color-fg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] hover:bg-[var(--color-surface-hover)] px-3.5 py-2 rounded-[6px] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Email
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hud-card p-4 flex items-center gap-3 text-sm text-[var(--color-fg)]"
              >
                <Linkedin className="w-4 h-4 text-[var(--color-muted)]" />
                LinkedIn
              </a>
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noreferrer"
                className="hud-card p-4 flex items-center gap-3 text-sm text-[var(--color-fg)]"
              >
                <Github className="w-4 h-4 text-[var(--color-muted)]" />
                GitHub
              </a>
            </div>
          </motion.div>

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-7 hud-card p-6 sm:p-7 space-y-4"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-muted)] mb-2"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-subtle)] focus:outline-none focus:border-[var(--color-border-strong)] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-muted)] mb-2"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-subtle)] focus:outline-none focus:border-[var(--color-border-strong)] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono-hud text-[11px] uppercase tracking-wider text-[var(--color-muted)] mb-2"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hi Aanjney, I'd love to connect about..."
                className="w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-subtle)] focus:outline-none focus:border-[var(--color-border-strong)] transition-colors resize-none"
              />
            </div>

            {errorText && (
              <p className="text-xs text-[var(--color-fg)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 py-2 rounded-[6px]">
                {errorText}
              </p>
            )}

            {status === "sent" && (
              <p className="text-xs text-[var(--color-accent)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 rounded-[6px]">
                {profile.web3formsKey
                  ? "Message sent successfully. I will reply soon."
                  : "Email draft opened. Hit send in your email app to reach me."}
              </p>
            )}

            <RippleButton
              type="submit"
              disabled={status === "sending"}
              variant="primary"
              className="px-6"
            >
              <Send className="w-4 h-4" />
              {status === "sending" ? "Sending..." : "Send Message"}
            </RippleButton>
          </motion.form>
        </div>

        <footer className="mt-20 pt-8 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 font-mono-hud text-xs text-[var(--color-subtle)]">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <span>·</span>
            <span>{profile.location}</span>
            <span>·</span>
            <a
              href="https://www.uixmat.dev/"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--color-muted)] hover:text-[var(--color-fg)] underline underline-offset-4 decoration-[var(--color-border-strong)] hover:decoration-[var(--color-fg)] transition-colors"
            >
              Design inspired by uixmat.dev
            </a>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="text-[var(--color-subtle)] hover:text-[var(--color-fg)] transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="text-[var(--color-subtle)] hover:text-[var(--color-fg)] transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="text-[var(--color-subtle)] hover:text-[var(--color-fg)] transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href="#top"
              aria-label="Back to top"
              className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-fg)] hover:border-[var(--color-border-strong)] transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
