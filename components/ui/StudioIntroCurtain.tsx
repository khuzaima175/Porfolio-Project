"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SESSION_KEY = "khuzaima_intro_v1";

export function StudioIntroCurtain() {
  const [progress, setProgress] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  const finishIntro = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
    setDismissed(true);
  };

  useEffect(() => {
    try {
      if (
        sessionStorage.getItem(SESSION_KEY) === "1" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setDismissed(true);
        return;
      }
    } catch {
      setDismissed(true);
      return;
    }

    const durationMs = 650;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.min(1, Math.max(0, elapsed / durationMs));
      // Fast cubic ease-out curve
      const eased = 1 - Math.pow(1 - t, 2.4);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          finishIntro();
        }, 140);
      }
    };

    rafId = requestAnimationFrame(tick);
    const safetyTimer = setTimeout(finishIntro, 1300);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          key="studio-intro-curtain"
          initial={{ y: "0%" }}
          exit={{
            y: "-100%",
            pointerEvents: "none",
            transition: {
              duration: 0.62,
              ease: [0.76, 0, 0.24, 1],
            },
          }}
          onClick={finishIntro}
          style={{ pointerEvents: dismissed ? "none" : "auto" }}
          className="fixed inset-0 z-[200] bg-[#0D0D0D] text-[#EAE8E3] flex flex-col justify-between p-6 sm:p-10 md:p-14 cursor-pointer select-none border-b border-white/[0.1]"
          aria-hidden="true"
        >
          {/* Top Index Strip */}
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-brand-subtle">
            <span>KHUZAIMA AHMED</span>
            <span className="text-brand-accent">PORTFOLIO / 26</span>
          </div>

          {/* Center Counter & Anodized Hairline Rule */}
          <div className="my-auto max-w-3xl w-full mx-auto space-y-5">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-brand-subtle">
                Studio Calibration
              </span>
              <span className="font-display text-6xl sm:text-8xl font-semibold tracking-tightest-editorial tabular-nums text-[#EAE8E3]">
                {String(progress).padStart(2, "0")}
              </span>
            </div>

            <div className="relative h-[1px] w-full bg-white/[0.1] overflow-hidden">
              <div
                style={{ width: `${progress}%` }}
                className="h-full bg-brand-accent transition-[width] duration-75 ease-out"
              />
            </div>
          </div>

          {/* Bottom Craft Tagline */}
          <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-brand-subtle">
            <span>SYSTEMS · AUDIO DSP · APPLIED AI</span>
            <span className="text-white/40">Click to skip</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
