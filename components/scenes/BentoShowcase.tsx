"use client";

import { useRef, useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
} from "framer-motion";
import { ArrowUpRight, Compass, Activity, Cpu, Layers, Plus, Minus } from "lucide-react";
import { Project } from "@/lib/data/projects";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TextRoll } from "@/components/ui/TextRoll";
import { Reveal } from "@/components/ui/Reveal";
import {
  ExperimentalDeck,
  ExperimentalDeckItem,
} from "@/components/ui/ExperimentalDeck";
import { EASE_ENTER } from "@/lib/motion/tokens";
import { playClick, playHoverTick } from "@/lib/audio/soundEngine";

interface BentoShowcaseProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

interface FlagshipChapter {
  project: Project;
  shortLabel: string;
  icon: typeof Compass;
  badge: string;
  summary: string;
  highlights: string[];
}

export function BentoShowcase({
  projects,
  onSelectProject,
}: BentoShowcaseProps) {
  const gnss = projects.find((p) => p.id === "gnss-engine") || projects[0];
  const audiosage = projects.find((p) => p.id === "audiosage") || projects[1];
  const auditor = projects.find((p) => p.id === "silent-auditor") || projects[2];
  const cinema = projects.find((p) => p.id === "cinemavault") || projects[3];

  const chapters: FlagshipChapter[] = [
    {
      project: gnss,
      shortLabel: "GNSS Engine",
      icon: Compass,
      badge: "Precision GPS Engine",
      summary:
        "Combines multiple satellite streams to dramatically improve vehicle positioning accuracy and keep tracking smoothly even inside tunnels.",
      highlights: ["88% higher GPS accuracy", "Tracks smoothly through tunnels"],
    },
    {
      project: audiosage,
      shortLabel: "AudioSage",
      icon: Activity,
      badge: "Live Browser Audio EQ",
      summary:
        "Analyzes headphone frequency curves and automatically generates smooth parametric EQ filters with live browser audio preview.",
      highlights: ["Auto-tunes headphones in seconds", "Real-time browser audio EQ"],
    },
    {
      project: auditor,
      shortLabel: "Silent Auditor",
      icon: Cpu,
      badge: "Lightweight Activity Log",
      summary:
        "Quietly tracks focused work hours and active applications on Windows with zero background slowdown or screen recording.",
      highlights: ["Zero background CPU slowdown", "Private local activity log"],
    },
    {
      project: cinema,
      shortLabel: "CinemaVault",
      icon: Layers,
      badge: "Verified Film Recommender",
      summary:
        "Analyzes your personal watch history to recommend films you will actually enjoy, cross-checked against real movie databases.",
      highlights: ["60% lower AI token cost", "Zero made-up movie titles"],
    },
  ];

  const moreProjects: ExperimentalDeckItem[] = [
    {
      project: projects.find((p) => p.id === "ai-learning-companion")!,
      indexNum: "05",
      plainDesc:
        "Turns YouTube lectures into flashcards and study plans with smart spaced repetition.",
      keyProof: "80% fewer SQL queries · SM-2",
    },
    {
      project: projects.find((p) => p.id === "yt-tracker")!,
      indexNum: "06",
      plainDesc:
        "Analyzes creator channels and video titles locally in the browser to spot topic gaps.",
      keyProof: "<150ms client-side NLP",
    },
    {
      project: projects.find((p) => p.id === "mobile-voice-notes")!,
      indexNum: "07",
      plainDesc:
        "Smooth mobile voice recorder with instant offline note search and reliable reminders.",
      keyProof: "60 FPS metering · SQLite FTS5",
    },
    {
      project: projects.find((p) => p.id === "location-diary")!,
      indexNum: "08",
      plainDesc:
        "Automatically logs places you visit and turns your day into a clean written diary.",
      keyProof: "Sub-10m geofence · Nightly AI",
    },
    {
      project: projects.find((p) => p.id === "calorie-tracker")!,
      indexNum: "09",
      plainDesc:
        "Fast, offline-first nutrition and calorie logger built for instant daily tracking.",
      keyProof: "0ms offline SQLite persistence",
    },
  ].filter((item) => Boolean(item.project));

  const accordionTrackRef = useRef<HTMLDivElement | null>(null);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mobileOpenIndex, setMobileOpenIndex] = useState<number>(0);

  const { scrollYProgress: accordionProgress } = useScroll({
    target: accordionTrackRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const unsub = accordionProgress.on("change", (latest) => {
      if (latest < 0.25) setScrollIndex(0);
      else if (latest < 0.52) setScrollIndex(1);
      else if (latest < 0.78) setScrollIndex(2);
      else setScrollIndex(3);
    });
    return () => unsub();
  }, [accordionProgress]);

  const activeBladeIndex = hoveredIndex !== null ? hoveredIndex : scrollIndex;

  const handleBladeClick = (idx: number, project: Project) => {
    playClick();
    if (activeBladeIndex === idx) {
      onSelectProject(project);
    } else {
      setScrollIndex(idx);
      setHoveredIndex(idx);
    }
  };

  return (
    <section id="bento" className="w-full">
      {/* =========================================================================
          PART 1A: DESKTOP CODROPS KINETIC BLADE ACCORDION (#111111)
         ========================================================================= */}
      <div
        ref={accordionTrackRef}
        className="hidden lg:block relative h-[220vh] bg-[#111111] text-[#EAE8E3] border-t border-white/[0.08]"
      >
        <div className="sticky top-0 h-[100dvh] flex flex-col justify-center overflow-hidden px-10 xl:px-14">
          <div className="max-w-[90rem] mx-auto w-full space-y-6">
            {/* Top Bar */}
            <div className="flex items-end justify-between gap-6">
              <div className="space-y-2">
                <Reveal variant="slide-right">
                  <span className="text-xs font-mono uppercase tracking-widest text-brand-accent block">
                    01 / Selected Work
                  </span>
                </Reveal>
                <Reveal variant="mask-up" delay={0.05}>
                  <h2 className="font-display text-5xl xl:text-6xl font-semibold tracking-tightest-editorial text-[#EAE8E3] leading-[1.02]">
                    Featured{" "}
                    <span className="text-[#918E88]">projects.</span>
                  </h2>
                </Reveal>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span className="font-mono text-xs text-brand-subtle">
                  Hover, click, or scroll to expand ·{" "}
                  <span className="text-[#EAE8E3]">0{activeBladeIndex + 1} / 04</span>
                </span>
                <div className="w-44 h-[2px] bg-white/[0.09] overflow-hidden">
                  <motion.div
                    style={{ scaleX: accordionProgress }}
                    className="h-full bg-brand-accent origin-left"
                  />
                </div>
              </div>
            </div>

            {/* 4 Expanding Cinema Blades */}
            <div
              onMouseLeave={() => setHoveredIndex(null)}
              className="flex gap-3.5 h-[64vh] max-h-[40rem] w-full"
            >
              {chapters.map((ch, idx) => {
                const isActive = activeBladeIndex === idx;
                const Icon = ch.icon;
                const project = ch.project;

                return (
                  <motion.div
                    key={project.id}
                    layout
                    transition={{
                      layout: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                    }}
                    onMouseEnter={() => {
                      if (hoveredIndex !== idx) playHoverTick();
                      setHoveredIndex(idx);
                    }}
                    onClick={() => handleBladeClick(idx, project)}
                    className={`relative rounded-lg overflow-hidden cursor-pointer flex flex-col justify-between transition-colors duration-500 ${
                      isActive
                        ? "flex-[4.6] bg-[#151515] border border-brand-accent/40 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)]"
                        : "flex-[0.82] bg-[#131313] border border-white/[0.08] hover:border-white/25"
                    }`}
                    data-cursor-interactive="true"
                  >
                    {/* Full-Bleed Background Artwork */}
                    {project.image && (
                      <img
                        src={project.image}
                        alt={project.title}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                          isActive
                            ? "opacity-100 scale-100"
                            : "opacity-25 scale-105 saturate-50"
                        }`}
                      />
                    )}

                    {/* Editorial Gradient Scrims */}
                    <div
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                        isActive
                          ? "bg-gradient-to-r from-[#0D0D0D]/95 via-[#0D0D0D]/80 to-[#0D0D0D]/20"
                          : "bg-[#0D0D0D]/75"
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/90 via-transparent to-[#0D0D0D]/40" />

                    {/* Top Index Row */}
                    <div className="relative z-10 p-5 xl:p-6 flex items-center justify-between">
                      <div className="flex items-center gap-2.5 font-mono text-xs">
                        <span
                          className={`font-semibold ${
                            isActive ? "text-brand-accent" : "text-brand-subtle"
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        {isActive && (
                          <motion.span
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.25 }}
                            className="text-brand-subtle uppercase tracking-wider"
                          >
                            · {project.category} · {project.year}
                          </motion.span>
                        )}
                      </div>

                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#111111]/85 backdrop-blur-md border border-white/12 text-[11px] font-mono text-[#EAE8E3]/90"
                        >
                          <Icon className="w-3.5 h-3.5 text-brand-accent" />
                          <span>{ch.badge}</span>
                        </motion.div>
                      )}
                    </div>

                    {/* Expanded Content vs Compressed Spine Title */}
                    {isActive ? (
                      <motion.div
                        key={`open-${project.id}`}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.12, ease: EASE_ENTER }}
                        className="relative z-10 p-6 xl:p-9 max-w-xl min-w-[340px] space-y-4"
                      >
                        <h3 className="font-display text-3xl xl:text-4xl font-semibold text-[#EAE8E3] tracking-tight leading-[1.1]">
                          {project.title}
                        </h3>

                        <p className="text-[#B5B1A9] text-sm xl:text-base leading-relaxed">
                          {ch.summary}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {ch.highlights.map((hl) => (
                            <span
                              key={hl}
                              className="px-3 py-1.5 rounded-sm bg-[#1B1B1B]/90 backdrop-blur-sm border border-white/[0.1] text-xs font-medium text-[#EAE8E3]"
                            >
                              {hl}
                            </span>
                          ))}
                        </div>

                        <div className="pt-2 flex items-center gap-3 flex-wrap">
                          <MagneticButton>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                playClick();
                                onSelectProject(project);
                              }}
                              className="group/btn inline-flex items-center space-x-2 px-5 py-2.5 rounded-sm bg-[#EAE8E3] text-[#0D0D0D] hover:bg-brand-accent-light transition-colors duration-200 text-xs sm:text-sm font-semibold cursor-pointer shadow-lg"
                              data-cursor-interactive="true"
                            >
                              <TextRoll>View Case Study</TextRoll>
                              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                            </button>
                          </MagneticButton>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.stopPropagation();
                                playClick();
                              }}
                              className="group/live inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#141414]/85 hover:bg-[#1E1E1E] border border-white/15 hover:border-brand-accent text-[#EAE8E3] text-xs sm:text-sm font-medium transition-colors backdrop-blur-sm"
                              data-cursor-interactive="true"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              <span>Live Site</span>
                              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                            </a>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      <div className="relative z-10 p-5 flex items-end justify-center h-full">
                        <span className="[writing-mode:vertical-rl] rotate-180 font-display text-lg font-medium tracking-tight text-[#EAE8E3]/75 whitespace-nowrap">
                          {ch.shortLabel}
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          PART 1B: MOBILE / TABLET INTERACTIVE ACCORDION (#111111)
         ========================================================================= */}
      <div className="lg:hidden bg-[#111111] text-[#EAE8E3] py-20 px-6 sm:px-10 border-t border-white/[0.08]">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-brand-accent block">
              01 / Selected Work
            </span>
            <h2 className="font-display text-4xl font-semibold tracking-tightest-editorial text-[#EAE8E3]">
              Featured <span className="text-[#918E88]">projects.</span>
            </h2>
          </div>

          <div className="space-y-3">
            {chapters.map((ch, idx) => {
              const isOpen = mobileOpenIndex === idx;
              const project = ch.project;
              const Icon = ch.icon;

              return (
                <div
                  key={project.id}
                  className={`rounded-lg border transition-colors overflow-hidden ${
                    isOpen
                      ? "bg-[#151515] border-brand-accent/40"
                      : "bg-[#131313] border-white/[0.08]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setMobileOpenIndex(idx)}
                    className="w-full p-5 flex items-center justify-between text-left gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-brand-accent">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-lg font-semibold text-[#EAE8E3] truncate">
                        {project.title}
                      </span>
                    </div>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-brand-accent flex-shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-brand-subtle flex-shrink-0" />
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: EASE_ENTER }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 space-y-4">
                          {project.image && (
                            <div
                              onClick={() => onSelectProject(project)}
                              className="relative w-full aspect-[16/10] rounded-md overflow-hidden bg-[#0D0D0D] border border-white/[0.08]"
                            >
                              <img
                                src={project.image}
                                alt={project.title}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute bottom-2.5 left-2.5 inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-sm bg-[#111111]/90 border border-white/12 text-[10px] font-mono text-[#EAE8E3]">
                                <Icon className="w-3 h-3 text-brand-accent" />
                                <span>{ch.badge}</span>
                              </div>
                            </div>
                          )}

                          <p className="text-sm text-brand-subtle leading-relaxed">
                            {ch.summary}
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {ch.highlights.map((hl) => (
                              <span
                                key={hl}
                                className="px-3 py-1 rounded-sm bg-[#1B1B1B] border border-white/[0.08] text-xs text-[#EAE8E3]/90"
                              >
                                {hl}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => onSelectProject(project)}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#EAE8E3] text-[#0D0D0D] text-xs font-semibold"
                            >
                              <span>View Case Study</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>

                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playClick();
                                }}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#141414]/85 hover:bg-[#1E1E1E] border border-white/15 hover:border-brand-accent text-[#EAE8E3] text-xs font-medium transition-colors"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                <span>Live Site</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* =========================================================================
          PART 2: MORE PROJECTS — INTERACTIVE 3D SPATIAL COVERFLOW DECK (#0D0D0D)
         ========================================================================= */}
      <div className="relative bg-[#0D0D0D] text-[#EAE8E3] py-24 sm:py-32 px-6 sm:px-10 md:px-14 border-t border-white/[0.08] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(200,182,158,0.06),transparent_60%)]"
        />
        <div className="relative z-10 max-w-[90rem] mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Reveal variant="slide-right">
                <span className="text-xs font-mono uppercase tracking-widest text-brand-accent block">
                  More Projects
                </span>
              </Reveal>
              <Reveal variant="mask-up" delay={0.05}>
                <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tightest-editorial text-[#EAE8E3] leading-tight">
                  Apps, tools &amp;{" "}
                  <span className="text-[#918E88]">experiments.</span>
                </h3>
              </Reveal>
            </div>
            <p className="text-brand-subtle max-w-sm text-xs sm:text-sm font-mono leading-relaxed">
              Drag stage, click side plates, or scrub index below
            </p>
          </div>

          <ExperimentalDeck
            items={moreProjects}
            onSelectProject={onSelectProject}
          />
        </div>
      </div>
    </section>
  );
}
