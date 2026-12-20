"use client";

import { useEffect } from "react";

/**
 * Ambient chromatic caustic light field + zero-rerender pointer specular tracker.
 * Provides living light behind translucent Liquid Glass surfaces and updates
 * `--gx` / `--gy` CSS variables on hovered glass panels for live meniscus refraction.
 */
export default function LiquidBackdrop() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastEvent: PointerEvent | null = null;
    let activeSurface: HTMLElement | null = null;

    const updateSpecular = () => {
      rafId = 0;
      const e = lastEvent;
      if (!e) return;

      const target = e.target instanceof Element
        ? (e.target.closest(
            ".liquid-glass, .liquid-glass-elevated, .liquid-glass-ruby, .dock--left"
          ) as HTMLElement | null)
        : null;

      if (activeSurface && activeSurface !== target) {
        activeSurface.style.removeProperty("--gx");
        activeSurface.style.removeProperty("--gy");
      }

      activeSurface = target;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      target.style.setProperty("--gx", `${x.toFixed(1)}%`);
      target.style.setProperty("--gy", `${y.toFixed(1)}%`);
    };

    const onPointerMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!rafId) {
        rafId = requestAnimationFrame(updateSpecular);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#060609]"
    >
      {/* Top-left molten ruby caustic orb */}
      <div
        className="absolute -top-32 -left-24 w-[34rem] h-[34rem] rounded-full opacity-45 blur-[110px] animate-liquid-drift-a"
        style={{
          background:
            "radial-gradient(circle, rgba(239, 68, 68, 0.52) 0%, rgba(153, 27, 27, 0.24) 48%, transparent 74%)",
        }}
      />

      {/* Center-right rose & violet glass refraction field */}
      <div
        className="absolute top-[18%] -right-28 w-[36rem] h-[36rem] rounded-full opacity-35 blur-[125px] animate-liquid-drift-b"
        style={{
          background:
            "radial-gradient(circle, rgba(244, 63, 94, 0.38) 0%, rgba(139, 92, 246, 0.18) 48%, transparent 75%)",
        }}
      />

      {/* Bottom ambient crimson-amber glow */}
      <div
        className="absolute -bottom-36 left-[22%] w-[38rem] h-[30rem] rounded-full opacity-35 blur-[120px] animate-liquid-drift-a"
        style={{
          animationDelay: "-9s",
          background:
            "radial-gradient(circle, rgba(220, 38, 38, 0.42) 0%, rgba(245, 158, 11, 0.12) 52%, transparent 76%)",
        }}
      />

      {/* Cool ice-cyan counter-light for realistic glass chromatic dispersion */}
      <div
        className="absolute top-[52%] left-[8%] w-[24rem] h-[24rem] rounded-full opacity-20 blur-[110px] animate-liquid-drift-b"
        style={{
          animationDelay: "-14s",
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(99, 102, 241, 0.12) 50%, transparent 75%)",
        }}
      />

      {/* Subtle architectural vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.035) 0%, transparent 55%), radial-gradient(ellipse at 50% 100%, rgba(0, 0, 0, 0.55) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
