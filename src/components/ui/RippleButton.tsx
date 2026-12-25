"use client";

import { useState, type ReactNode, type MouseEvent } from "react";

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface RippleButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: "primary" | "secondary";
  className?: string;
}

export default function RippleButton({
  children,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  className = "",
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const spawnRipple = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const id = Date.now() + Math.random();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setRipples((prev) => [...prev, { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 680);
  };

  const baseStyles =
    variant === "primary"
      ? "bg-[var(--color-fg)] text-[var(--color-bg)] hover:bg-[var(--color-accent)]"
      : "border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg)] hover:bg-[var(--color-surface-hover)]";

  const rippleColor =
    variant === "primary" ? "rgba(5, 5, 7, 0.25)" : "rgba(244, 244, 246, 0.22)";

  const content = (
    <>
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="ripple-wave"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            backgroundColor: rippleColor,
          }}
        />
      ))}
    </>
  );

  const classes = `relative overflow-hidden inline-flex items-center justify-center rounded-[6px] px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 ${baseStyles} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        onClick={(e) => {
          spawnRipple(e);
          onClick?.();
        }}
        className={classes}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => {
        spawnRipple(e);
        onClick?.();
      }}
      className={classes}
    >
      {content}
    </button>
  );
}
