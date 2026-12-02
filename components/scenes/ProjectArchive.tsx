"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Github, FileText } from "lucide-react";
import { PROJECTS, Project } from "@/lib/data/projects";
import { useLocalTime } from "@/lib/hooks/useLocalTime";
import { scrollToTarget } from "@/lib/utils/scroll";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ScrollTextReveal } from "@/components/ui/ScrollTextReveal";
import { TextRoll } from "@/components/ui/TextRoll";
import { Reveal } from "@/components/ui/Reveal";
import {
  SkillConstellation3D,
  ConstellationSkill,
} from "@/components/ui/SkillConstellation3D";
import { EASE_ENTER, SPRING_LAYOUT } from "@/lib/motion/tokens";

interface ProjectArchiveProps {
  onSelectProject: (project: Project) => void;
}

type SkillCategory = "All" | "Systems" | "AI & Backend" | "Web & Mobile";

const SKILLS: ConstellationSkill[] = [
  { name: "Python", category: "Systems", projectId: "gnss-engine", projectLabel: "GNSS Precision Engine" },
  { name: "NumPy", category: "Systems", projectId: "gnss-engine", projectLabel: "GNSS Precision Engine" },
  { name: "SciPy", category: "Systems", projectId: "audiosage", projectLabel: "AudioSage Acoustic Suite" },
  { name: "Web Audio API", category: "Systems", projectId: "audiosage", projectLabel: "AudioSage Acoustic Suite" },
  { name: "Win32 Ctypes", category: "Systems", projectId: "silent-auditor", projectLabel: "The Silent AI Daily Auditor" },
  { name: "Bash", category: "Systems", projectId: "gnss-engine", projectLabel: "GNSS Precision Engine" },
  { name: "FastAPI", category: "AI & Backend", projectId: "ai-learning-companion", projectLabel: "AI Learning Companion 2.0" },
  { name: "Gemini API", category: "AI & Backend", projectId: "cinemavault", projectLabel: "CinemaVault" },
  { name: "PostgreSQL", category: "AI & Backend", projectId: "ai-learning-companion", projectLabel: "AI Learning Companion 2.0" },
  { name: "SQLite", category: "AI & Backend", projectId: "mobile-voice-notes", projectLabel: "Mobile Voice Recorder & Notes" },
  { name: "Docker", category: "AI & Backend", projectId: "yt-tracker", projectLabel: "YT Tracker Growth Studio" },
  { name: "Next.js", category: "Web & Mobile", projectId: "cinemavault", projectLabel: "CinemaVault" },
  { name: "React", category: "Web & Mobile", projectId: "yt-tracker", projectLabel: "YT Tracker Growth Studio" },
  { name: "TypeScript", category: "Web & Mobile", projectId: "ai-learning-companion", projectLabel: "AI Learning Companion 2.0" },
  { name: "React Native", category: "Web & Mobile", projectId: "calorie-tracker", projectLabel: "Smart Calorie Tracker App" },
  { name: "Tailwind CSS", category: "Web & Mobile", projectId: "location-diary", projectLabel: "My Location Diary" },
];

const CATEGORIES: SkillCategory[] = ["All", "Systems", "AI & Backend", "Web & Mobile"];

export function ProjectArchive({ onSelectProject }: ProjectArchiveProps) {
  const localTime = useLocalTime();
  const [activeCategory, setActiveCategory] = useState<SkillCategory>("All");
  const [hoveredSkill, setHoveredSkill] = useState<ConstellationSkill | null>(null);

  const handleOpenProject = (projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId);
    if (found) onSelectProject(found);
  };

  return (
    <section
      id="archive"
      className="bg-[#111111] text-[#EAE8E3] py-24 sm:py-32 px-6 sm:px-10 md:px-14 w-full border-t border-white/[0.08] overflow-hidden"
    >
      <div className="max-w-[90rem] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT STAGE: 3D INTERACTIVE SKILL CONSTELLATION GLOBE (7 COLS) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease: EASE_ENTER }}
            className="lg:col-span-7 rounded-lg bg-[#141414] border border-white/[0.1] overflow-hidden flex flex-col min-h-[380px] lg:min-h-[620px] shadow-2xl"
          >
            {/* Top Bar */}
            <div className="px-5 sm:px-7 py-4 border-b border-white/[0.08] bg-[#171717]/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-sm bg-brand-accent" />
                <span className="font-mono text-xs uppercase tracking-widest text-[#EAE8E3] font-medium">
                  Interactive Skill Globe
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-sm bg-[#0D0D0D] border border-white/[0.08]">
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`relative px-2.5 sm:px-3 py-1 rounded-sm text-[10px] sm:text-[11px] font-mono transition-colors z-10 cursor-pointer ${
                        isActive
                          ? "text-[#0D0D0D] font-semibold"
                          : "text-brand-subtle hover:text-[#EAE8E3]"
                      }`}
                      data-cursor-interactive="true"
                    >
                      {isActive && (
                        <motion.div
                          layoutId="skill-filter-pill"
                          transition={SPRING_LAYOUT}
                          className="absolute inset-0 bg-[#EAE8E3] rounded-sm -z-10"
                        />
                      )}
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3D Draggable Fibonacci Sphere Stage */}
            <div className="flex-1 relative flex flex-col overflow-hidden">
              <img
                src="/images/bg/hero-studio.jpg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 scale-105 mix-blend-lighten"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,#141414_82%)]"
              />
              <SkillConstellation3D
                skills={SKILLS}
                activeCategory={activeCategory}
                hoveredSkillName={hoveredSkill?.name || null}
                onHoverSkill={setHoveredSkill}
                onSelectSkill={(skill) => handleOpenProject(skill.projectId)}
              />
            </div>

            {/* Bottom Readout Bar */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-white/[0.08] bg-[#111111] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-brand-subtle">
              <span>
                <span className="md:hidden">Tap any skill to inspect project</span>
                <span className="hidden md:inline">Drag to orbit · Click any node</span>
              </span>
              {hoveredSkill ? (
                <span className="text-brand-accent">
                  {hoveredSkill.name} → {hoveredSkill.projectLabel} ↗
                </span>
              ) : (
                <span>16 Technologies · 9 Shipped Projects</span>
              )}
            </div>
          </motion.div>

          {/* RIGHT ARCHITECTURAL HAIRLINE LEDGER (5 COLS) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="h-full rounded-lg bg-[#141414] border border-white/[0.1] divide-y divide-white/[0.08] flex flex-col justify-between">
              {/* Row 1: Editorial Bio & Actions */}
              <div className="p-7 sm:p-8 space-y-5 flex-1 flex flex-col justify-center">
                <Reveal variant="slide-right">
                  <span className="text-xs font-mono uppercase tracking-widest text-brand-accent block">
                    02 / About
                  </span>
                </Reveal>

                <Reveal variant="mask-up" delay={0.05}>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#EAE8E3] leading-[1.08] tracking-tightest-editorial">
                    Engineering built to{" "}
                    <span className="text-[#918E88]">feel effortless.</span>
                  </h2>
                </Reveal>

                <ScrollTextReveal
                  text="I'm Khuzaima Ahmed, an engineer based in Karachi focused on systems software, applied AI, and full-stack web and mobile products built to be fast, private, and reliable."
                  highlightWords={[
                    "khuzaima",
                    "ahmed",
                    "karachi",
                    "systems",
                    "applied",
                    "ai",
                    "fast",
                    "private",
                    "reliable",
                  ]}
                  className="text-sm sm:text-base leading-relaxed"
                />

                <div className="flex items-center gap-3 flex-wrap pt-1">
                  <MagneticButton>
                    <a
                      href="mailto:khuzaima.ahmed.33820@gmail.com?subject=Resume%20Request%20-%20Khuzaima%20Ahmed"
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#EAE8E3] text-[#0D0D0D] hover:bg-brand-accent-light text-xs sm:text-sm font-semibold transition-colors shadow-lg"
                      data-cursor-interactive="true"
                    >
                      <FileText className="w-4 h-4" />
                      <TextRoll>Request Resume</TextRoll>
                    </a>
                  </MagneticButton>

                  <MagneticButton>
                    <a
                      href="https://github.com/khuzaima175"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border border-white/15 hover:border-white/40 bg-transparent hover:bg-white/[0.05] text-[#EAE8E3] text-xs sm:text-sm font-medium transition-colors"
                      data-cursor-interactive="true"
                    >
                      <Github className="w-4 h-4" />
                      <TextRoll>GitHub</TextRoll>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                    </a>
                  </MagneticButton>
                </div>
              </div>

              {/* Row 2: Two-Cell Hairline Telemetry Strip */}
              <div className="grid grid-cols-2 divide-x divide-white/[0.08]">
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between text-[11px] font-mono text-brand-subtle uppercase tracking-wider">
                    <span>Base</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="mt-3">
                    <div className="font-display text-lg font-semibold text-[#EAE8E3]">
                      Karachi, PK
                    </div>
                    <div className="font-mono text-xs text-brand-accent mt-1 tabular-nums">
                      {localTime} PKT
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToTarget("bento")}
                  className="group p-5 sm:p-6 text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
                  data-cursor-interactive="true"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-brand-subtle uppercase tracking-wider">
                    <span>Shipped</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-brand-subtle group-hover:text-brand-accent transition-colors" />
                  </div>
                  <div className="mt-3">
                    <div className="font-display text-3xl font-semibold text-[#EAE8E3] tabular-nums leading-none">
                      09
                    </div>
                    <div className="text-xs text-brand-subtle mt-1.5">
                      Production Systems
                    </div>
                  </div>
                </button>
              </div>

              {/* Row 3: Active Node Inspector */}
              <div className="p-5 sm:p-6 min-h-[116px] flex items-center">
                <AnimatePresence mode="wait">
                  {hoveredSkill ? (
                    <motion.div
                      key={hoveredSkill.name}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="w-full flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-brand-accent">
                          {hoveredSkill.category}
                        </div>
                        <div className="font-display text-lg font-semibold text-[#EAE8E3] truncate">
                          {hoveredSkill.name}
                        </div>
                        <div className="text-xs text-brand-subtle truncate">
                          Used in {hoveredSkill.projectLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenProject(hoveredSkill.projectId)}
                        className="px-4 py-2 rounded-sm bg-[#EAE8E3] hover:bg-brand-accent-light text-[#0D0D0D] text-xs font-semibold flex items-center gap-1.5 flex-shrink-0 cursor-pointer transition-colors"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="idle-focus"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="w-full space-y-1.5"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-brand-subtle">
                        <span>Core Focus</span>
                        <span className="text-emerald-400">Open for Roles</span>
                      </div>
                      <div className="font-display text-base sm:text-lg font-medium text-[#EAE8E3]">
                        Systems Software · Audio DSP · Applied AI
                      </div>
                      <div className="text-xs text-brand-subtle">
                        Hover or click any node on the 3D globe to inspect a matching project.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
