"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Project } from "@/lib/data/projects";
import { TextRoll } from "@/components/ui/TextRoll";
import { EASE_ENTER, SPRING_LAYOUT } from "@/lib/motion/tokens";
import { playClick, playHoverTick } from "@/lib/audio/soundEngine";

export interface ExperimentalDeckItem {
  project: Project;
  indexNum: string;
  plainDesc: string;
  keyProof: string;
}

interface ExperimentalDeckProps {
  items: ExperimentalDeckItem[];
  onSelectProject: (project: Project) => void;
}

const SHORT_LABELS: Record<string, string> = {
  "ai-learning-companion": "AI Learning 2.0",
  "yt-tracker": "YT Growth Studio",
  "mobile-voice-notes": "Voice Notes AI",
  "location-diary": "Location Diary",
  "calorie-tracker": "Calorie Tracker",
};

function getCircularOffset(idx: number, active: number, total: number): number {
  let diff = idx - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export function ExperimentalDeck({
  items,
  onSelectProject,
}: ExperimentalDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const downXRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  if (items.length === 0) return null;

  const total = items.length;
  const activeItem = items[activeIndex] || items[0];

  const stepBy = (delta: number) => {
    playClick();
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    downXRef.current = e.clientX;
    draggedRef.current = false;
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (downXRef.current === null) return;
    const dx = e.clientX - downXRef.current;
    downXRef.current = null;
    if (Math.abs(dx) >= 45) {
      draggedRef.current = true;
      stepBy(dx < 0 ? 1 : -1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    }
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="space-y-8 focus:outline-none"
    >
      {/* 1. 3D Spatial Perspective Coverflow Stage */}
      <div
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        style={{ perspective: "1400px" }}
        className="relative h-[320px] sm:h-[420px] lg:h-[470px] w-full overflow-hidden select-none touch-pan-y flex items-center justify-center"
      >
        {/* Subtle Studio Stage Radial Floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D0D0D] to-transparent z-30"
        />

        {items.map((item, idx) => {
          const diff = getCircularOffset(idx, activeIndex, total);
          const absDiff = Math.abs(diff);
          const isCenter = diff === 0;

          const xPct =
            absDiff === 0
              ? "0%"
              : absDiff === 1
              ? `${diff * 56}%`
              : `${diff * 86}%`;
          const scale = absDiff === 0 ? 1 : absDiff === 1 ? 0.8 : 0.64;
          const rotateY = absDiff === 0 ? 0 : -diff * (absDiff === 1 ? 30 : 46);
          const zIndex = absDiff === 0 ? 30 : absDiff === 1 ? 20 : 10;
          const opacity = absDiff === 0 ? 1 : absDiff === 1 ? 0.65 : 0.3;
          const scrimOpacity = absDiff === 0 ? 0 : absDiff === 1 ? 0.45 : 0.72;

          return (
            <motion.button
              key={item.project.id}
              type="button"
              onClick={() => {
                if (draggedRef.current) {
                  draggedRef.current = false;
                  return;
                }
                playClick();
                if (isCenter) {
                  onSelectProject(item.project);
                } else {
                  setActiveIndex(idx);
                }
              }}
              onMouseEnter={() => {
                if (
                  !isCenter &&
                  typeof window !== "undefined" &&
                  window.matchMedia("(hover: hover)").matches
                ) {
                  playHoverTick();
                }
              }}
              aria-label={
                isCenter
                  ? `Inspect ${item.project.title}`
                  : `Focus ${item.project.title}`
              }
              initial={false}
              animate={{
                x: xPct,
                scale,
                rotateY,
                opacity,
              }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 28,
                mass: 0.9,
              }}
              style={{
                zIndex,
                transformStyle: "preserve-3d",
              }}
              className={`group absolute w-[84%] sm:w-[66%] lg:w-[54%] max-w-[740px] aspect-[16/10] rounded-md overflow-hidden border text-left cursor-pointer transform-gpu will-change-transform ${
                absDiff >= 2 ? "hidden sm:block" : ""
              } ${
                isCenter
                  ? "border-brand-accent/45 shadow-[0_36px_90px_-24px_rgba(0,0,0,0.95)]"
                  : "border-white/[0.12] hover:border-white/30"
              }`}
              data-cursor-interactive="true"
            >
              {/* Cohesive Editorial Studio Photograph */}
              {item.project.image && (
                <img
                  src={item.project.image}
                  alt={item.project.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              )}

              {/* GPU-Composited Depth Dimmer (Replaces expensive CSS filter repaints on mobile) */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{ opacity: scrimOpacity }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 bg-[#0D0D0D]"
              />

              {/* Subtle Vignette Scrims */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/80 via-transparent to-[#0D0D0D]/40" />

              {/* Center Plate Titanium Corner Reticles */}
              {isCenter && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-brand-accent/70 transition-opacity duration-300"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-brand-accent/70 transition-opacity duration-300"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-brand-accent/70 transition-opacity duration-300"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-brand-accent/70 transition-opacity duration-300"
                  />
                </>
              )}

              {/* Minimal Plate Metadata Overlay */}
              <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-wider">
                <span className="px-2 py-0.5 rounded-sm bg-[#0D0D0D]/80 backdrop-blur-sm border border-white/10 text-brand-accent">
                  {item.indexNum} / 09 · {item.project.category}
                </span>
                {isCenter && (
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-[#0D0D0D]/80 backdrop-blur-sm border border-white/10 text-[#EAE8E3]/85 opacity-80 group-hover:opacity-100 group-hover:border-brand-accent/50 transition-all">
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}

        {/* Tactile Mechanical Prev / Next Controls */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            stepBy(-1);
          }}
          aria-label="Previous project"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-sm bg-[#141414]/90 hover:bg-[#1E1E1E] border border-white/12 hover:border-brand-accent text-[#EAE8E3] flex items-center justify-center transition-colors backdrop-blur-md cursor-pointer"
          data-cursor-interactive="true"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            stepBy(1);
          }}
          aria-label="Next project"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-sm bg-[#141414]/90 hover:bg-[#1E1E1E] border border-white/12 hover:border-brand-accent text-[#EAE8E3] flex items-center justify-center transition-colors backdrop-blur-md cursor-pointer"
          data-cursor-interactive="true"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Synchronized 12-Column Architectural Dossier Strip */}
      <div className="border-y border-white/[0.08] py-7 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.project.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_ENTER }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            {/* Cols 1-5: Index + Title */}
            <div className="lg:col-span-5 space-y-1.5">
              <div className="font-mono text-xs text-brand-accent uppercase tracking-wider">
                {activeItem.indexNum} / 09 · {activeItem.project.category} ·{" "}
                {activeItem.project.year}
              </div>
              <h4 className="font-display text-2xl sm:text-3xl font-semibold text-[#EAE8E3] tracking-tight leading-snug">
                {activeItem.project.title}
              </h4>
            </div>

            {/* Cols 6-9: Plain Description + Slash Stack */}
            <div className="lg:col-span-4 space-y-2.5">
              <p className="text-sm text-brand-subtle leading-relaxed">
                {activeItem.plainDesc}
              </p>
              <div className="font-mono text-[11px] text-[#918E88]">
                {activeItem.project.techStack.slice(0, 4).join(" / ")}
              </div>
            </div>

            {/* Cols 10-12: Key Proof + CTA */}
            <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3.5">
              <span className="font-mono text-xs text-[#EAE8E3]/90 lg:text-right">
                {activeItem.keyProof}
              </span>
              <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                {activeItem.project.liveUrl && (
                  <a
                    href={activeItem.project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playClick()}
                    className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#141414]/85 hover:bg-[#1E1E1E] border border-white/15 hover:border-brand-accent text-[#EAE8E3] text-xs font-medium transition-colors"
                    data-cursor-interactive="true"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Live Site</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onSelectProject(activeItem.project);
                  }}
                  className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#EAE8E3] hover:bg-brand-accent-light text-[#0D0D0D] text-xs font-semibold transition-colors cursor-pointer"
                  data-cursor-interactive="true"
                >
                  <TextRoll>Inspect Case Study</TextRoll>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3. Interactive Indexed Scrubber Rail */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          const label = SHORT_LABELS[item.project.id] || item.project.title;

          return (
            <button
              key={item.project.id}
              type="button"
              onClick={() => {
                playClick();
                setActiveIndex(idx);
              }}
              onMouseEnter={() => {
                if (
                  !isActive &&
                  typeof window !== "undefined" &&
                  window.matchMedia("(hover: hover)").matches
                ) {
                  playHoverTick();
                  setActiveIndex(idx);
                }
              }}
              className={`relative text-left px-3.5 py-3 rounded-sm transition-colors cursor-pointer border ${
                idx === items.length - 1 && items.length % 2 === 1
                  ? "col-span-2 sm:col-span-1"
                  : ""
              } ${
                isActive
                  ? "bg-[#151515] border-white/[0.12] text-[#EAE8E3]"
                  : "bg-transparent border-white/[0.05] hover:border-white/[0.12] text-brand-subtle hover:text-[#EAE8E3]"
              }`}
              data-cursor-interactive="true"
            >
              {isActive && (
                <motion.div
                  layoutId="experimental-scrubber-bar"
                  transition={SPRING_LAYOUT}
                  className="absolute top-0 left-0 right-0 h-[1.5px] bg-brand-accent"
                />
              )}
              <div className="font-mono text-[10px] text-brand-accent mb-1">
                {item.indexNum}
              </div>
              <div className="font-display text-xs sm:text-sm font-medium truncate">
                {label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
