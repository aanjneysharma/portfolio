"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks, profile } from "@/data/portfolio";

interface IdleSpeck {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  phase: number;
  tint: string;
}

interface WakeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  tint: string;
}

const BLEED = 28;

export default function HudNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const navRef = useRef<HTMLElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetSlotRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const sectionIds = navLinks.map((l) => l.href.replace("#", ""));

    const updateActive = () => {
      setScrolled(window.scrollY > 36);
      const probeY = window.scrollY + window.innerHeight * 0.32;

      if (window.scrollY < window.innerHeight * 0.45) {
        setActiveIndex(-1);
        return;
      }

      let found = -1;
      for (let i = 0; i < sectionIds.length; i++) {
        const el = document.getElementById(sectionIds[i]);
        if (!el) continue;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (probeY >= top && probeY < bottom) {
          found = i;
          break;
        }
      }
      if (
        found === -1 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80
      ) {
        found = sectionIds.length - 1;
      }
      setActiveIndex(found);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || activeIndex < 0) {
      targetSlotRef.current = { ...targetSlotRef.current, active: false };
      return;
    }
    const slot = slotRefs.current[activeIndex];
    if (!slot) return;
    const navRect = nav.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    targetSlotRef.current = {
      x: slotRect.left - navRect.left + slotRect.width / 2 + BLEED,
      y: slotRect.top - navRect.top + slotRect.height / 2 + BLEED,
      active: true,
    };
  }, [activeIndex]);

  // Monochrome white/silver sparkle cluster jumping along a downward curved arc between ◇ slots
  useEffect(() => {
    const nav = navRef.current;
    const canvas = canvasRef.current;
    if (!nav || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const speckPalette = [
      "255, 255, 255",
      "232, 232, 238",
      "200, 200, 208",
      "168, 168, 178",
    ];

    const idleSpecks: IdleSpeck[] = Array.from({ length: 10 }, (_, i) => ({
      angle: (i / 10) * Math.PI * 2 + Math.random() * 0.4,
      radius: 2.5 + Math.random() * 4.5,
      speed: (i % 2 === 0 ? 1 : -1) * (0.0008 + Math.random() * 0.0012),
      size: 0.7 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      tint: speckPalette[Math.floor(Math.random() * speckPalette.length)],
    }));

    const wake: WakeParticle[] = [];

    let initialized = false;
    let curX = 0;
    let curY = 0;

    let flying = false;
    let flightStart = 0;
    let flightDuration = 520;
    let startX = 0;
    let startY = 0;
    let ctrlX = 0;
    let ctrlY = 0;
    let destX = 0;
    let destY = 0;
    let lastDestX = -1;
    let lastDestY = -1;
    let opacity = 0;
    let animId = 0;

    const resizeCanvas = () => {
      const rect = nav.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width + BLEED * 2));
      const h = Math.max(1, Math.round(rect.height + BLEED * 2));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.left = `-${BLEED}px`;
      canvas.style.top = `-${BLEED}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);
      const rect = nav.getBoundingClientRect();
      const cw = rect.width + BLEED * 2;
      const ch = rect.height + BLEED * 2;
      ctx.clearRect(0, 0, cw, ch);

      const target = targetSlotRef.current;

      if (!target.active) {
        opacity += (0 - opacity) * 0.14;
      } else {
        opacity += (1 - opacity) * 0.18;

        if (!initialized) {
          curX = target.x;
          curY = target.y;
          destX = target.x;
          destY = target.y;
          lastDestX = target.x;
          lastDestY = target.y;
          initialized = true;
        } else if (Math.hypot(target.x - lastDestX, target.y - lastDestY) > 6) {
          if (prefersReducedMotion) {
            curX = target.x;
            curY = target.y;
            flying = false;
          } else {
            const dist = Math.hypot(target.x - curX, target.y - curY);
            startX = curX;
            startY = curY;
            destX = target.x;
            destY = target.y;
            ctrlX = (startX + destX) / 2;
            const dip = Math.min(Math.max(dist * 0.24, 16), 34);
            ctrlY = Math.max(startY, destY) + dip;
            flightDuration = Math.min(Math.max(dist * 1.45, 420), 620);
            flightStart = now;
            flying = true;
          }
          lastDestX = target.x;
          lastDestY = target.y;
        }
      }

      if (flying) {
        const rawT = Math.min(1, (now - flightStart) / flightDuration);
        const t = easeInOutCubic(rawT);
        const inv = 1 - t;
        const nextX = inv * inv * startX + 2 * inv * t * ctrlX + t * t * destX;
        const nextY = inv * inv * startY + 2 * inv * t * ctrlY + t * t * destY;

        const vx = nextX - curX;
        const vy = nextY - curY;
        curX = nextX;
        curY = nextY;

        for (let i = 0; i < 3; i++) {
          if (wake.length > 48) wake.shift();
          wake.push({
            x: curX + (Math.random() - 0.5) * 4.5,
            y: curY + (Math.random() - 0.5) * 4.5,
            vx: -vx * 0.08 + (Math.random() - 0.5) * 0.45,
            vy: -vy * 0.08 + (Math.random() - 0.5) * 0.45,
            size: 0.7 + Math.random() * 1.15,
            life: 1,
            maxLife: 20 + Math.random() * 16,
            tint: speckPalette[Math.floor(Math.random() * speckPalette.length)],
          });
        }

        if (rawT >= 1) {
          flying = false;
          curX = destX;
          curY = destY;
        }
      }

      for (let i = wake.length - 1; i >= 0; i--) {
        const p = wake[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= 1 / p.maxLife;
        if (p.life <= 0) {
          wake.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${p.tint}, ${p.life * 0.78 * opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + p.life * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      if (opacity < 0.02) return;

      const haloR = flying ? 13 : 10;
      const grad = ctx.createRadialGradient(curX, curY, 0, curX, curY, haloR);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * opacity})`);
      grad.addColorStop(0.35, `rgba(220, 220, 228, ${0.38 * opacity})`);
      grad.addColorStop(1, "rgba(220, 220, 228, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(curX, curY, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 255, 255, ${0.98 * opacity})`;
      ctx.beginPath();
      ctx.arc(curX, curY, flying ? 2.1 : 1.75, 0, Math.PI * 2);
      ctx.fill();

      if (!flying) {
        for (const s of idleSpecks) {
          s.angle += s.speed;
          const r = s.radius + Math.sin(now * 0.0022 + s.phase) * 1.1;
          const sx = curX + Math.cos(s.angle) * r;
          const sy = curY + Math.sin(s.angle) * r;
          const twinkle = 0.45 + 0.55 * Math.sin(now * 0.0045 + s.phase);
          ctx.fillStyle = `rgba(${s.tint}, ${twinkle * 0.85 * opacity})`;
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? "bg-[var(--color-bg)] border-b border-[var(--color-border)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="#top"
          onClick={() => setActiveIndex(-1)}
          className="font-mono-hud text-sm font-medium tracking-tight text-[var(--color-fg)] hover:text-[var(--color-muted)] transition-colors whitespace-nowrap"
        >
          {profile.shortHandle}
        </a>

        {/* Desktop Nav with ◇ slots & monochrome jumping sparkle */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="relative hidden md:flex items-center gap-1"
        >
          {navLinks.map((item, idx) => {
            const isActive = activeIndex === idx;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveIndex(idx)}
                className={`relative flex items-center gap-1.5 font-mono-hud text-xs px-2.5 py-1.5 rounded-[6px] transition-colors ${
                  isActive
                    ? "text-[var(--color-fg)]"
                    : "text-[var(--color-muted)] hover:text-[var(--color-fg)]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className={`inline-flex items-center justify-center w-2.5 h-2.5 text-[9px] leading-none transition-opacity duration-300 ${
                    isActive ? "opacity-0" : "opacity-55"
                  }`}
                >
                  ◇
                </span>
              </a>
            );
          })}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute"
          />
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg)] hover:border-[var(--color-border-strong)] transition-colors"
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {open && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-5 py-4 space-y-1"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between font-mono-hud text-sm text-[var(--color-muted)] hover:text-[var(--color-fg)] py-2 px-2 rounded-[6px] hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              <span>{item.label}</span>
              <span aria-hidden="true" className="text-[10px] text-[var(--color-subtle)]">
                ◇
              </span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
