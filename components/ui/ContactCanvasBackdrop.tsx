"use client";

import { useEffect, useRef } from "react";

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function ContactCanvasBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const isMobile = isCoarsePointer || window.innerWidth < 768;

    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.4;
    let currentX = 0.5;
    let currentY = 0.4;
    const ripples: Ripple[] = [];
    let isIntersecting = true;
    let isTabVisible = true;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    if (prefersReducedMotion) {
      return;
    }

    const render = () => {
      rafId = 0;
      if (!isIntersecting || !isTabVisible) {
        if (!isMobile) {
          rafId = requestAnimationFrame(render);
        }
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (!isMobile) {
        currentX += (pointerX - currentX) * 0.05;
        currentY += (pointerY - currentY) * 0.05;

        // Architectural cursor coordinate hairlines + warm titanium micro-spotlight
        const cx = width * currentX;
        const cy = height * currentY;
        const rSpot = Math.max(width, height) * 0.32;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rSpot);
        grad.addColorStop(0, "rgba(200, 182, 158, 0.055)");
        grad.addColorStop(0.55, "rgba(200, 182, 158, 0.015)");
        grad.addColorStop(1, "rgba(17, 17, 17, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.stroke();
      }

      // Click/tap ripple rings in anodized titanium
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 3.6;
        rp.alpha *= 0.96;

        ctx.strokeStyle = `rgba(200, 182, 158, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (rp.radius >= rp.maxRadius || rp.alpha < 0.01) {
          ripples.splice(i, 1);
        }
      }

      // On mobile, only run RAF while ripples are actively expanding; desktop keeps continuous gaze tracking
      if (!isMobile || ripples.length > 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isMobile || isCoarsePointer || e.pointerType === "touch") return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      pointerX = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointerY = (e.clientY - rect.top) / Math.max(1, rect.height);
    };

    const handlePointerDown = (e: PointerEvent) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 6,
        maxRadius: 240,
        alpha: 0.32,
      });
      if (isMobile && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
      },
      { rootMargin: "100px" }
    );
    observer.observe(canvas);

    const handleVisibility = () => {
      isTabVisible = document.visibilityState === "visible";
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);

    if (!isMobile) {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
