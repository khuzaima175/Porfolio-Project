"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SPRING_LAYOUT } from "@/lib/motion/tokens";
import { useScrollSpy } from "@/lib/hooks/useScrollSpy";
import { scrollToTarget } from "@/lib/utils/scroll";

const SECTIONS = [
  { id: "storyboard", label: "01 Overview" },
  { id: "bento", label: "02 Work" },
  { id: "archive", label: "03 About" },
  { id: "method", label: "04 Principles" },
  { id: "contact", label: "05 Contact" },
];

const SECTION_IDS = SECTIONS.map((s) => s.id);

export function ProgressRail() {
  const activeId = useScrollSpy(SECTION_IDS, 0.35);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <nav
      aria-label="Page section indicator"
      className="fixed right-4 sm:right-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end space-y-2.5 bg-[#12161F]/80 backdrop-blur-md border border-white/10 px-2 py-3 rounded-full shadow-xl pointer-events-auto"
    >
      {SECTIONS.map(({ id, label }) => {
        const isActive = activeId === id;
        const isHovered = hoveredId === id;

        return (
          <div key={id} className="relative flex items-center justify-end">
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.14 }}
                  className="mr-4 px-2.5 py-1 rounded-full bg-[#12161F] border border-white/15 text-white font-mono text-[10px] whitespace-nowrap shadow-xl pointer-events-none"
                >
                  {label}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => scrollToTarget(id)}
              onMouseEnter={() => setHoveredId(id)}
              onMouseLeave={() => setHoveredId(null)}
              aria-label={label}
              aria-current={isActive ? "true" : undefined}
              className="py-1 px-0.5 flex items-center justify-end cursor-pointer group"
              data-cursor-interactive="true"
            >
              <motion.span
                layout
                transition={SPRING_LAYOUT}
                className={`block h-[2px] rounded-full transition-colors duration-200 ${
                  isActive
                    ? "w-5 bg-brand-accent"
                    : "w-2 bg-white/30 group-hover:w-3.5 group-hover:bg-white/70"
                }`}
              />
            </button>
          </div>
        );
      })}
    </nav>
  );
}
