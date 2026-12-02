"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ScrollTextReveal } from "@/components/ui/ScrollTextReveal";
import { Odometer } from "@/components/ui/Odometer";
import { Reveal } from "@/components/ui/Reveal";
import { EASE_ENTER, SPRING_LAYOUT } from "@/lib/motion/tokens";

interface ComparisonPreset {
  id: string;
  shortName: string;
  baselineName: string;
  stat1: { label: string; value: string; desc: string; ratio: number };
  stat2: { label: string; value: string; desc: string; ratio: number };
  stat3: { label: string; value: string; desc: string; ratio: number };
}

const PRESETS: ComparisonPreset[] = [
  {
    id: "gnss",
    shortName: "GNSS Fusion",
    baselineName: "Raw Consumer GPS L1",
    stat1: {
      label: "Accuracy Gain",
      value: "88.4%",
      desc: "Lower horizontal RMS error (1.235m vs 10.89m)",
      ratio: 0.88,
    },
    stat2: {
      label: "Ground Truth",
      value: "2,493",
      desc: "Validation epochs vs 2cm NovAtel RTK reference",
      ratio: 0.95,
    },
    stat3: {
      label: "Tunnel Drift",
      value: "0.062 m/s",
      desc: "Dead-reckoning drift during 60s signal blackouts",
      ratio: 0.92,
    },
  },
  {
    id: "auditor",
    shortName: "Silent Auditor",
    baselineName: "Screen-Recording Time Trackers",
    stat1: {
      label: "CPU Overhead",
      value: "0.0%",
      desc: "Win32 ctypes foreground polling with zero lag",
      ratio: 1.0,
    },
    stat2: {
      label: "Ghost Hours",
      value: "0 hrs",
      desc: "Retroactive AFK reattribution eliminates false time",
      ratio: 1.0,
    },
    stat3: {
      label: "Call Buffer",
      value: "30 min",
      desc: "Relaxed AFK threshold during muted audio calls",
      ratio: 0.85,
    },
  },
  {
    id: "peq",
    shortName: "AudioSage DSP",
    baselineName: "Manual Trial-and-Error EQ",
    stat1: {
      label: "Target Error",
      value: "≤ 0.5 dB",
      desc: "Residual RMS error against Harman 2019 curve",
      ratio: 0.94,
    },
    stat2: {
      label: "DSP Latency",
      value: "23 ms",
      desc: "Live tab audio capture with 30ms anti-pop fade",
      ratio: 0.9,
    },
    stat3: {
      label: "Grid Search",
      value: "48 Steps",
      desc: "Logarithmic steps per frequency decade",
      ratio: 0.88,
    },
  },
  {
    id: "tokens",
    shortName: "CinemaVault",
    baselineName: "Verbose JSON LLM Prompts",
    stat1: {
      label: "Token Cut",
      value: "60%",
      desc: "Prompt payload reduction via pipe-delimited CSV",
      ratio: 0.6,
    },
    stat2: {
      label: "Hallucination",
      value: "0.0%",
      desc: "100% verified against live OMDb ground truth",
      ratio: 1.0,
    },
    stat3: {
      label: "Failover",
      value: "3-Tier",
      desc: "Automatic model routing cascade on rate limits",
      ratio: 0.92,
    },
  },
  {
    id: "learning",
    shortName: "Learning 2.0",
    baselineName: "N+1 Query Web Apps",
    stat1: {
      label: "Query Cut",
      value: "80%",
      desc: "Reduced DB round-trips from 1+2N+V down to 3",
      ratio: 0.8,
    },
    stat2: {
      label: "Cache Hit",
      value: "0 ms",
      desc: "Client SWR caching + serverless keep-alive pings",
      ratio: 1.0,
    },
    stat3: {
      label: "Retention",
      value: "SM-2",
      desc: "Atomic PostgreSQL RPC spaced repetition scheduling",
      ratio: 0.96,
    },
  },
  {
    id: "yt",
    shortName: "YT Tracker",
    baselineName: "Cloud-Heavy Creator Tools",
    stat1: {
      label: "NLP Latency",
      value: "<15 ms",
      desc: "Client-side n-gram topic clustering in-browser",
      ratio: 0.88,
    },
    stat2: {
      label: "Topic Gaps",
      value: ">60%",
      desc: "Competitor content gap & velocity detection",
      ratio: 0.75,
    },
    stat3: {
      label: "API Budget",
      value: "Zero Waste",
      desc: "Thread-local client pooling & multi-layer caching",
      ratio: 1.0,
    },
  },
  {
    id: "mobile",
    shortName: "Voice Notes",
    baselineName: "Cloud-Only Voice Recorders",
    stat1: {
      label: "Metering UI",
      value: "60 FPS",
      desc: "Decoupled 10Hz dBFS updates without re-renders",
      ratio: 1.0,
    },
    stat2: {
      label: "Local Search",
      value: "<1 ms",
      desc: "SQLite FTS5 indexing with highlighted snippets",
      ratio: 0.98,
    },
    stat3: {
      label: "Reminders",
      value: "Exact OS",
      desc: "Bypasses Android Doze with lock-screen actions",
      ratio: 0.95,
    },
  },
  {
    id: "location",
    shortName: "Location Diary",
    baselineName: "Battery-Draining GPS Trackers",
    stat1: {
      label: "Geofence",
      value: "Sub-10m",
      desc: "Haversine distance math for accurate dwell times",
      ratio: 0.9,
    },
    stat2: {
      label: "Check-In",
      value: "1-Click",
      desc: "Out-of-band email verification via Resend API",
      ratio: 1.0,
    },
    stat3: {
      label: "Summaries",
      value: "100% Auto",
      desc: "Nightly narrative diary generation via Gemini",
      ratio: 1.0,
    },
  },
  {
    id: "calorie",
    shortName: "Calorie App",
    baselineName: "Cloud-Locked Nutrition Apps",
    stat1: {
      label: "Save Speed",
      value: "0 ms",
      desc: "Instant offline persistence backed by SQLite",
      ratio: 1.0,
    },
    stat2: {
      label: "Privacy",
      value: "100% Local",
      desc: "Zero external network calls for food logs",
      ratio: 1.0,
    },
    stat3: {
      label: "Macros",
      value: "Real-Time",
      desc: "Immediate macro-nutrient formula balancing",
      ratio: 0.95,
    },
  },
];

export function ComparisonSection() {
  const [selectedId, setSelectedId] = useState<string>("gnss");
  const [showAllSystems, setShowAllSystems] = useState(false);

  const visiblePresets = showAllSystems ? PRESETS : PRESETS.slice(0, 4);
  const current = PRESETS.find((p) => p.id === selectedId) || PRESETS[0];

  return (
    <section
      id="compare"
      className="py-24 sm:py-32 px-4 sm:px-10 w-full border-t border-white/[0.08] bg-black"
    >
      <div className="max-w-[96vw] 2xl:max-w-[104rem] mx-auto space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-6 space-y-3">
            <Reveal variant="slide-right">
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-500 block">
                02 / Measured Impact
              </span>
            </Reveal>
            <Reveal variant="mask-up" delay={0.05}>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tightest-editorial text-white leading-[1.02]">
                Numbers that{" "}
                <span className="text-neutral-500">hold up.</span>
              </h2>
            </Reveal>
          </div>

          <div className="lg:col-span-6 text-base sm:text-lg leading-relaxed">
            <ScrollTextReveal
              text="Every project is measured against the conventional baseline it replaces — cutting consumer GPS error by 88.4 percent, polling Windows foreground state at 0.0% CPU, and tuning live Web Audio biquad filters inside the browser with zero bloat."
              highlightWords={[
                "conventional",
                "88.4",
                "Windows",
                "0.0%",
                "Web",
                "Audio",
                "biquad",
                "zero",
                "bloat",
              ]}
            />
          </div>
        </div>

        {/* Minimalist Monochrome Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {visiblePresets.map((preset) => {
              const isActive = preset.id === selectedId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedId(preset.id)}
                  className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-black font-semibold"
                      : "text-neutral-400 hover:text-white bg-white/[0.03] border border-white/[0.08]"
                  }`}
                  data-cursor-interactive="true"
                >
                  {isActive && (
                    <motion.div
                      layoutId="benchmark-active-pill"
                      transition={SPRING_LAYOUT}
                      className="absolute inset-0 bg-white rounded-full -z-0"
                    />
                  )}
                  <span className="relative z-10">{preset.shortName}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAllSystems((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/12 hover:border-white/35 text-xs font-mono text-neutral-400 hover:text-white transition-colors cursor-pointer"
              data-cursor-interactive="true"
            >
              {showAllSystems ? (
                <>
                  <span>Top 4</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>+5 More</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>

          <div className="font-mono text-xs text-neutral-500">
            vs <span className="text-neutral-300">{current.baselineName}</span>
          </div>
        </div>

        {/* Open Architectural Hairline 3-Column Delta Ledger */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_ENTER }}
            className="border-y border-white/[0.1] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.1]"
          >
            {[current.stat1, current.stat2, current.stat3].map((stat, i) => (
              <div
                key={`${current.id}-stat-${i}`}
                className="py-8 sm:py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between space-y-6 hover:bg-white/[0.015] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-neutral-500 uppercase tracking-wider">
                    <span>{stat.label}</span>
                    <span>0{i + 1}</span>
                  </div>

                  <div className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight tabular-nums">
                    <Odometer value={stat.value} triggerOnView={false} duration={0.55} />
                  </div>

                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {stat.desc}
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase tracking-wider">
                    <span>Baseline</span>
                    <span className="text-white">{current.shortName}</span>
                  </div>
                  <div className="h-[2px] bg-white/[0.1] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.ratio * 100}%` }}
                      transition={SPRING_LAYOUT}
                      className="h-full bg-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
