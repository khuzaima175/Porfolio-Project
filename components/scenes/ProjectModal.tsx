"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown, Zap, ArrowUpRight } from "lucide-react";
import Lenis from "lenis";
import { Project } from "@/lib/data/projects";
import { AcousticVisualizer } from "@/components/specimens/AcousticVisualizer";
import { GNSSSimulator } from "@/components/specimens/GNSSSimulator";
import { SensoryRibbon } from "@/components/specimens/SensoryRibbon";
import { Odometer } from "@/components/ui/Odometer";
import { EASE_ENTER, SPRING_LAYOUT } from "@/lib/motion/tokens";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const scrollWrapperRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "deep-dive">("overview");
  const [specimenOpen, setSpecimenOpen] = useState(false);
  const [isInnerScrolled, setIsInnerScrolled] = useState(false);

  useEffect(() => {
    if (project) {
      setActiveTab("overview");
      setSpecimenOpen(false);
      setIsInnerScrolled(false);
    }
  }, [project]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (project) {
      document.body.style.overflow = "hidden";
      if (typeof window !== "undefined" && (window as any).__lenis) {
        (window as any).__lenis.stop();
      }
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
      if (typeof window !== "undefined" && (window as any).__lenis) {
        (window as any).__lenis.start();
      }
    }

    return () => {
      document.body.style.overflow = "";
      if (typeof window !== "undefined" && (window as any).__lenis) {
        (window as any).__lenis.start();
      }
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  useEffect(() => {
    if (!project || !scrollWrapperRef.current) return;

    const isTouchDevice =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0);

    if (isTouchDevice) {
      const el = scrollWrapperRef.current;
      const handleNativeScroll = () => {
        setIsInnerScrolled(el.scrollTop > 100);
      };
      el.addEventListener("scroll", handleNativeScroll, { passive: true });
      return () => {
        el.removeEventListener("scroll", handleNativeScroll);
      };
    }

    const modalLenis = new Lenis({
      wrapper: scrollWrapperRef.current,
      content: scrollContentRef.current || scrollWrapperRef.current,
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      syncTouch: false,
    });

    modalLenis.on("scroll", (e: any) => {
      setIsInnerScrolled(e.scroll > 100);
    });

    let rafId: number;
    function raf(time: number) {
      modalLenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      modalLenis.destroy();
    };
  }, [project]);

  const hasSpecimen = project && project.specimenType && project.specimenType !== "none";

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={`modal-root-${project.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
        >
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#080808]/85 backdrop-blur-lg cursor-pointer"
          />

          {/* Centered Cinematic Modal Shell */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
            data-lenis-prevent="true"
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.32, ease: EASE_ENTER }}
            className="relative w-full max-w-5xl bg-[#121212] border border-white/[0.12] rounded-lg sm:rounded-xl max-h-[90dvh] flex flex-col shadow-[0_40px_100px_-20px_rgba(0,0,0,0.95)] z-10 overflow-hidden text-[#EAE8E3] select-text transform-gpu"
          >
            {/* Modal Header */}
            <div className="flex-shrink-0 bg-[#161616]/95 backdrop-blur-xl border-b border-white/[0.08] px-5 sm:px-7 py-4 flex items-center justify-between gap-4 z-20">
              <div className="flex items-center space-x-3 overflow-hidden">
                <span className="px-2.5 py-1 bg-brand-accent/15 border border-brand-accent/30 text-brand-accent font-mono text-[10px] uppercase rounded-sm font-medium flex-shrink-0">
                  {project.category}
                </span>
                <span className="text-brand-subtle font-mono text-xs flex-shrink-0">
                  {project.year}
                </span>
                {isInnerScrolled && (
                  <motion.span
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="hidden sm:inline-block font-display text-xs font-semibold text-[#EAE8E3] truncate border-l border-white/10 pl-3"
                  >
                    {project.title}
                  </motion.span>
                )}
              </div>

              {/* Centered Tab Switcher */}
              <div className="hidden md:flex items-center p-1 rounded-sm bg-[#0D0D0D] border border-white/[0.08]">
                {(["overview", "deep-dive"] as const).map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`relative px-4 py-1.5 rounded-sm text-xs font-mono transition-colors z-10 cursor-pointer ${
                        isActive ? "text-[#0D0D0D] font-semibold" : "text-brand-subtle hover:text-[#EAE8E3]"
                      }`}
                      data-cursor-interactive="true"
                    >
                      {isActive && (
                        <motion.div
                          layoutId="modal-tab-pill"
                          transition={SPRING_LAYOUT}
                          className="absolute inset-0 bg-[#EAE8E3] rounded-sm -z-10"
                        />
                      )}
                      <span>{tab === "overview" ? "Overview" : "Technical Deep-Dive"}</span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={onClose}
                className="p-2 text-brand-subtle hover:text-[#EAE8E3] hover:bg-white/10 rounded-sm transition-colors duration-200 flex-shrink-0 cursor-pointer"
                data-cursor-interactive="true"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Tab Switcher */}
            <div className="flex-shrink-0 flex md:hidden border-b border-white/[0.08] bg-[#161616] relative">
              {(["overview", "deep-dive"] as const).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 text-xs font-mono uppercase tracking-widest transition-colors relative cursor-pointer ${
                      isActive ? "text-[#EAE8E3] font-semibold" : "text-brand-subtle hover:text-[#EAE8E3]"
                    }`}
                  >
                    {tab === "overview" ? "Overview" : "Technical Deep-Dive"}
                    {isActive && (
                      <motion.div
                        layoutId="modal-tab-underline-mobile"
                        transition={SPRING_LAYOUT}
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-accent"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Scroll Body */}
            <div
              ref={scrollWrapperRef}
              data-lenis-prevent="true"
              className="flex-1 overflow-y-auto overscroll-contain min-h-0 custom-scrollbar"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <div ref={scrollContentRef} className="p-5 sm:p-8 space-y-7">
                <AnimatePresence mode="wait">
                  {activeTab === "overview" && (
                    <motion.div
                      key="overview"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: EASE_ENTER }}
                      className="space-y-7"
                    >
                      {/* Widescreen 2-Column Hero Split */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        {project.image && (
                          <div className="lg:col-span-6 relative border border-white/[0.1] overflow-hidden bg-[#0D0D0D] rounded-lg aspect-[16/10] shadow-xl">
                            <img
                              src={project.image}
                              alt={project.title}
                              loading="eager"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute bottom-3 right-3 px-3 py-1 bg-[#0D0D0D]/85 backdrop-blur-md border border-white/10 text-brand-subtle font-mono text-[10px] rounded-sm">
                              {project.year} · Production System
                            </div>
                          </div>
                        )}

                        <div className={`${project.image ? "lg:col-span-6" : "lg:col-span-12"} space-y-4`}>
                          <div>
                            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#EAE8E3] tracking-tight leading-tight">
                              {project.title}
                            </h2>
                            <p className="text-brand-subtle text-sm sm:text-base mt-2 leading-relaxed">
                              {project.tagline}
                            </p>
                          </div>

                          <div className="p-4 bg-brand-accent/10 border-l-2 border-brand-accent rounded-r-md">
                            <p className="text-[#EAE8E3] text-sm leading-relaxed">
                              {project.executivePitch}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {project.techStack.map((tech, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 bg-white/[0.05] border border-white/[0.08] text-[#EAE8E3]/90 text-xs font-medium rounded-sm"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          {project.liveUrl && (
                            <div className="pt-1">
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#EAE8E3] hover:bg-brand-accent-light text-[#0D0D0D] text-xs font-semibold transition-colors"
                                data-cursor-interactive="true"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                <span>Visit Live App</span>
                                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </a>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 3 Validated Metrics */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        {project.metrics.map((metric, idx) => (
                          <div
                            key={idx}
                            className="p-4 sm:p-5 bg-[#161616] border border-white/[0.08] rounded-lg"
                          >
                            <div className="text-brand-subtle font-mono text-[10px] uppercase">
                              {metric.label}
                            </div>
                            <div className="font-display text-xl sm:text-2xl font-semibold text-brand-accent tabular-nums mt-1 flex items-center">
                              <Odometer value={metric.value} triggerOnView={false} />
                            </div>
                            <div className="text-xs text-brand-subtle mt-1 leading-snug">
                              {metric.description}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Interactive Demo */}
                      {hasSpecimen && (
                        <div className="border border-white/[0.1] rounded-lg overflow-hidden relative bg-[#161616]">
                          <button
                            onClick={() => setSpecimenOpen((v) => !v)}
                            className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/[0.04] transition-colors cursor-pointer"
                            data-cursor-interactive="true"
                          >
                            <div className="flex items-center space-x-2 text-xs font-mono">
                              <Zap className="w-3.5 h-3.5 text-brand-accent" />
                              <span className="text-white font-semibold uppercase tracking-wider">
                                Interactive Demo
                              </span>
                              <span className="text-brand-subtle hidden sm:inline">
                                — run live simulation in browser
                              </span>
                            </div>
                            <ChevronDown
                              className={`w-4 h-4 text-brand-subtle transition-transform duration-300 flex-shrink-0 ${
                                specimenOpen ? "rotate-180 text-brand-accent" : ""
                              }`}
                            />
                          </button>

                          <AnimatePresence>
                            {specimenOpen && (
                              <motion.div
                                key="specimen"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.35, ease: EASE_ENTER }}
                                className="overflow-hidden border-t border-white/[0.08] relative"
                              >
                                <div className="p-4">
                                  {project.specimenType === "acoustic" && <AcousticVisualizer />}
                                  {project.specimenType === "gnss" && <GNSSSimulator />}
                                  {project.specimenType === "sensory" && <SensoryRibbon />}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}

                      <button
                        onClick={() => setActiveTab("deep-dive")}
                        className="w-full py-3 rounded-lg border border-white/12 text-brand-subtle hover:text-[#EAE8E3] hover:border-brand-accent/60 transition-colors font-mono text-xs uppercase tracking-widest cursor-pointer"
                        data-cursor-interactive="true"
                      >
                        View Technical Deep-Dive →
                      </button>
                    </motion.div>
                  )}

                  {activeTab === "deep-dive" && (
                    <motion.div
                      key="deep-dive"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: EASE_ENTER }}
                      className="space-y-7"
                    >
                      <div>
                        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#EAE8E3] tracking-tight leading-snug">
                          {project.title}
                        </h2>
                        <p className="text-brand-subtle text-sm mt-1.5">
                          Architecture &amp; Engineering Highlights
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xs font-mono text-brand-subtle uppercase tracking-wider mb-4">
                          Core Architecture Highlights
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {project.architectureHighlights.map((arch, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.3,
                                delay: idx * 0.04,
                                ease: EASE_ENTER,
                              }}
                              className="p-5 bg-[#161616] border border-white/[0.08] rounded-lg hover:border-white/15 transition-colors"
                            >
                              <div className="flex items-center space-x-2 text-[#EAE8E3] font-display text-sm font-semibold">
                                <span className="text-brand-accent font-mono">0{idx + 1}.</span>
                                <span>{arch.title}</span>
                              </div>
                              <p className="text-brand-subtle text-sm mt-2 leading-relaxed">
                                {arch.detail}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {project.hardMetrics && project.hardMetrics.length > 0 && (
                        <div>
                          <h3 className="text-xs font-mono text-brand-subtle uppercase tracking-wider mb-3">
                            Quantitative Benchmarks
                          </h3>
                          <div className="p-5 bg-[#161616] border border-white/[0.08] rounded-lg space-y-3">
                            {project.hardMetrics.map((hm, idx) => (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.3,
                                  delay: 0.08 + idx * 0.03,
                                  ease: EASE_ENTER,
                                }}
                                className="flex items-start space-x-2.5 text-sm font-mono text-[#EAE8E3]/90 leading-relaxed"
                              >
                                <span className="text-brand-accent font-bold flex-shrink-0">
                                  [{idx + 1}]
                                </span>
                                <span>{hm}</span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <h3 className="text-xs font-mono text-brand-subtle uppercase tracking-wider mb-3">
                          Engineering Outcomes
                        </h3>
                        <ul className="space-y-3">
                          {project.resumeBullets.map((bullet, idx) => (
                            <li
                              key={idx}
                              className="flex items-start space-x-2.5 text-sm sm:text-base text-brand-subtle leading-relaxed"
                            >
                              <span className="text-brand-accent mt-1 flex-shrink-0">&bull;</span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 bg-[#161616]/95 backdrop-blur-xl border-t border-white/[0.08] px-5 sm:px-7 py-3.5 flex items-center justify-between gap-3 text-brand-subtle font-mono text-xs z-20">
              <span className="text-[11px] uppercase truncate">ID: {project.id}</span>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#141414] hover:bg-[#1E1E1E] border border-white/15 hover:border-brand-accent text-[#EAE8E3] text-xs font-sans font-medium transition-colors"
                    data-cursor-interactive="true"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Visit Live App</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                )}
                <button
                  onClick={onClose}
                  className="px-5 py-2 bg-[#EAE8E3] text-[#0D0D0D] hover:bg-brand-accent-light font-semibold transition-colors duration-200 rounded-sm text-xs cursor-pointer"
                  data-cursor-interactive="true"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
