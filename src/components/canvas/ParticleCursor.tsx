"use client";

import { useEffect, useRef } from "react";

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
}

interface OrbitSpeck {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  phase: number;
  alpha: number;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]';

export default function ParticleCursor() {
  const dotWrapRef = useRef<HTMLDivElement>(null);
  const outerGlowRef = useRef<HTMLDivElement>(null);
  const coreDotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!isFinePointer || prefersReducedMotion) return;

    const dotWrap = dotWrapRef.current;
    const outerGlow = outerGlowRef.current;
    const coreDot = coreDotRef.current;
    const canvas = canvasRef.current;
    if (!dotWrap || !outerGlow || !coreDot || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    document.documentElement.classList.add("custom-dot-cursor");

    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    let targetX = -100;
    let targetY = -100;
    let lastSpawnX = -100;
    let lastSpawnY = -100;
    let x = -100;
    let y = -100;
    let visible = false;
    let animId = 0;

    let isHoveringInteractive = false;
    let isClicking = false;
    let clickPulse = 0;

    let curR = 255;
    let curG = 255;
    let curB = 255;
    let curScale = 1;

    // Calm, slow orbiting specks matching the nav sparkle cluster
    const orbitSpecks: OrbitSpeck[] = Array.from({ length: 8 }, (_, i) => ({
      angle: (i / 8) * Math.PI * 2 + Math.random() * 0.4,
      radius: 9 + Math.random() * 5.5,
      speed: (i % 2 === 0 ? 1 : -0.85) * (0.0045 + Math.random() * 0.004),
      size: 0.8 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.4,
    }));

    const particles: TrailParticle[] = [];
    const MAX_PARTICLES = 90;

    const spawn = (px: number, py: number, dx: number, dy: number, burst = false) => {
      const speed = Math.min(Math.hypot(dx, dy), 40);
      const count = burst ? 10 : speed > 14 ? 3 : speed > 4 ? 2 : 1;

      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) particles.shift();
        const angle = burst ? (i / count) * Math.PI * 2 + Math.random() * 0.4 : 0;
        const burstSpeed = burst ? 1.4 + Math.random() * 1.8 : 0;
        const jitterX = (Math.random() - 0.5) * 6;
        const jitterY = (Math.random() - 0.5) * 6;

        particles.push({
          x: px + jitterX,
          y: py + jitterY,
          vx: burst
            ? Math.cos(angle) * burstSpeed
            : -dx * 0.04 + (Math.random() - 0.5) * 0.75,
          vy: burst
            ? Math.sin(angle) * burstSpeed
            : -dy * 0.04 + (Math.random() - 0.5) * 0.75,
          size: 0.9 + Math.random() * (burst ? 2.1 : 1.8),
          life: 1,
          maxLife: burst ? 26 + Math.random() * 14 : 22 + Math.random() * 18,
          r: Math.round(curR),
          g: Math.round(curG),
          b: Math.round(curB),
        });
      }
    };

    const onMove = (e: PointerEvent) => {
      const prevX = targetX;
      const prevY = targetY;
      targetX = e.clientX;
      targetY = e.clientY;

      const el = e.target as Element | null;
      isHoveringInteractive = Boolean(el?.closest(INTERACTIVE_SELECTOR));

      if (!visible) {
        x = targetX;
        y = targetY;
        lastSpawnX = targetX;
        lastSpawnY = targetY;
        visible = true;
        dotWrap.style.opacity = "1";
        return;
      }

      const dist = Math.hypot(targetX - lastSpawnX, targetY - lastSpawnY);
      if (dist >= 4) {
        spawn(targetX, targetY, targetX - prevX, targetY - prevY);
        lastSpawnX = targetX;
        lastSpawnY = targetY;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isClicking = true;
      clickPulse = 1;
      const el = e.target as Element | null;
      if (el?.closest(INTERACTIVE_SELECTOR)) {
        isHoveringInteractive = true;
      }
      if (visible) {
        spawn(e.clientX, e.clientY, 0, 0, true);
      }
    };

    const onPointerUp = () => {
      isClicking = false;
    };

    const onLeave = () => {
      visible = false;
      dotWrap.style.opacity = "0";
    };

    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);

    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);

      let goalR = 248;
      let goalG = 248;
      let goalB = 250;
      let goalScale = 1;

      if (isClicking || clickPulse > 0.15) {
        goalR = 255;
        goalG = 255;
        goalB = 255;
        goalScale = 1.45;
      } else if (isHoveringInteractive) {
        goalR = 196;
        goalG = 200;
        goalB = 208;
        goalScale = 1.28;
      }

      clickPulse *= 0.88;
      curR += (goalR - curR) * 0.12;
      curG += (goalG - curG) * 0.12;
      curB += (goalB - curB) * 0.12;
      curScale += (goalScale - curScale) * 0.14;

      const rgb = `${Math.round(curR)}, ${Math.round(curG)}, ${Math.round(curB)}`;

      ctx.clearRect(0, 0, w, h);

      if (visible) {
        x += (targetX - x) * 0.34;
        y += (targetY - y) * 0.34;
        dotWrap.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${curScale.toFixed(3)})`;

        outerGlow.style.backgroundColor = `rgba(${rgb}, 0.45)`;
        coreDot.style.backgroundColor = `rgb(${rgb})`;
        coreDot.style.boxShadow = `0 0 12px rgba(${rgb}, 0.95)`;

        // Moving twinkling specks orbiting the blurred dot just like the nav cluster!
        const orbitScale = isHoveringInteractive ? 1.25 : 1;
        for (const s of orbitSpecks) {
          s.angle += s.speed;
          const r = (s.radius + Math.sin(now * 0.0024 + s.phase) * 2.0) * orbitScale;
          const sx = x + Math.cos(s.angle) * r;
          const sy = y + Math.sin(s.angle) * r;
          const twinkle = 0.4 + 0.6 * Math.sin(now * 0.005 + s.phase);
          ctx.fillStyle = `rgba(${rgb}, ${twinkle * s.alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.life -= 1 / p.maxLife;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = p.life * 0.8;
        const r = p.size * (0.45 + p.life * 0.55);

        ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      document.documentElement.classList.remove("custom-dot-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[69] pointer-events-none hidden md:block"
      />
      <div
        ref={dotWrapRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[70] pointer-events-none hidden md:block opacity-0 transition-opacity duration-200 will-change-transform"
      >
        <div
          ref={outerGlowRef}
          className="w-5 h-5 rounded-full bg-white/45 blur-[6px]"
        />
        <div
          ref={coreDotRef}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-full bg-white blur-[0.7px]"
        />
      </div>
    </>
  );
}
