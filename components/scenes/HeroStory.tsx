"use client";

import { useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ShaderTerrainHero } from "@/components/ui/ShaderTerrainHero";
import { HeroArtifact3D } from "@/components/ui/HeroArtifact3D";
import { TextRoll } from "@/components/ui/TextRoll";
import { EASE_ENTER } from "@/lib/motion/tokens";
import { scrollToTarget } from "@/lib/utils/scroll";
import { playClick } from "@/lib/audio/soundEngine";

function KineticTextLine({
  text,
  className = "",
  hoverColor = "#DDD0BE",
}: {
  text: string;
  className?: string;
  hoverColor?: string;
}) {
  const words = text.split(" ");

  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      {words.map((word, wIdx) => (
        <span key={wIdx} className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0">
          {word.split("").map((char, cIdx) => (
            <motion.span
              key={`${wIdx}-${cIdx}`}
              aria-hidden="true"
              whileHover={{ y: -6, color: hoverColor }}
              transition={{ type: "spring", stiffness: 450, damping: 20 }}
              className="inline-block cursor-default"
            >
              {char}
            </motion.span>
          ))}
        </span>
      ))}
    </span>
  );
}

export function HeroStory() {
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const line1X = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const line2X = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.15]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 70]);

  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const smoothPtrX = useSpring(ptrX, { stiffness: 120, damping: 24 });
  const smoothPtrY = useSpring(ptrY, { stiffness: 120, damping: 24 });

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    ptrX.set(nx * -28);
    ptrY.set(ny * -24);
  };

  const handleHeroPointerLeave = () => {
    ptrX.set(0);
    ptrY.set(0);
  };

  return (
    <section
      id="storyboard"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#0D0D0D] pt-24 sm:pt-28 pb-8 px-6 sm:px-10 md:px-14"
    >
      {/* Bespoke Studio Architectural Photography + Real-Time Three.js Topographic Ripple */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <motion.div
          style={{ scale: bgScale, y: bgY, x: smoothPtrX }}
          className="absolute inset-0 will-change-transform"
        >
          <motion.img
            style={{ y: smoothPtrY }}
            src="/images/bg/hero-studio.jpg"
            alt=""
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-right opacity-50"
          />
        </motion.div>

        {/* Directional Editorial Legibility Scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D]/90 via-[#0D0D0D]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/60 via-transparent to-[#0D0D0D]" />

        {/* Subtle Interactive Topographic Contour Light Overlay */}
        <div className="absolute inset-0 opacity-45 mix-blend-screen">
          <ShaderTerrainHero />
        </div>
      </div>

      {/* Main Container */}
      <motion.div
        style={{ scale: heroScale, y: heroY, opacity: heroOpacity }}
        className="relative z-10 max-w-[90rem] mx-auto w-full flex-1 flex flex-col justify-between gap-8 pt-4 sm:pt-8"
      >
        {/* Asymmetric 12-Column Architectural Showcase */}
        <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center py-4 sm:py-6">
          {/* Left 7 Cols: Quiet Kicker + Kinetic Headline + CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_ENTER }}
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-brand-subtle"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Available for Roles · Karachi, PK</span>
            </motion.div>

            <div className="space-y-1">
              <div className="overflow-hidden py-1">
                <motion.h1
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.8, ease: EASE_ENTER }}
                  style={{ x: line1X }}
                  className="font-display text-4xl sm:text-6xl xl:text-[5rem] 2xl:text-[5.5rem] font-semibold tracking-[-0.045em] leading-[0.98] text-[#EAE8E3]"
                >
                  <KineticTextLine text="Building fast, reliable" hoverColor="#DDD0BE" />
                </motion.h1>
              </div>
              <div className="overflow-hidden py-1">
                <motion.p
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.85, delay: 0.08, ease: EASE_ENTER }}
                  style={{ x: line2X }}
                  className="font-display text-4xl sm:text-6xl xl:text-[5rem] 2xl:text-[5.5rem] font-semibold tracking-[-0.045em] leading-[1.02] text-[#918E88]"
                >
                  <KineticTextLine text="software that actually ships." hoverColor="#EAE8E3" />
                </motion.p>
              </div>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease: EASE_ENTER }}
              className="max-w-xl text-brand-subtle text-base sm:text-lg font-normal leading-relaxed"
            >
              I design and build desktop tools, AI products, and web &amp; mobile apps
              focused on speed, privacy, and clean engineering.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: EASE_ENTER }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <MagneticButton>
                <button
                  onClick={() => {
                    playClick();
                    scrollToTarget("bento");
                  }}
                  className="group inline-flex items-center space-x-2.5 px-6 sm:px-7 py-3.5 rounded-sm bg-[#EAE8E3] text-[#0D0D0D] hover:bg-brand-accent-light transition-colors duration-200 text-sm font-semibold cursor-pointer shadow-lg"
                  data-cursor-interactive="true"
                >
                  <TextRoll>View Selected Work</TextRoll>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </MagneticButton>

              <MagneticButton pullDistance={5}>
                <button
                  onClick={() => {
                    playClick();
                    scrollToTarget("contact");
                  }}
                  className="group inline-flex items-center space-x-2 px-6 py-3.5 rounded-sm border border-white/15 hover:border-white/35 bg-transparent hover:bg-white/[0.05] text-[#EAE8E3] transition-colors duration-200 text-sm font-medium cursor-pointer"
                  data-cursor-interactive="true"
                >
                  <TextRoll>Get in Touch</TextRoll>
                </button>
              </MagneticButton>
            </motion.div>
          </div>

          {/* Right 5 Cols: Real-Time 3D Gyroscopic Titanium Sculpture */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: EASE_ENTER }}
            className="lg:col-span-5 h-[340px] sm:h-[420px] lg:h-[520px] flex items-center justify-center"
          >
            <HeroArtifact3D />
          </motion.div>
        </div>

        {/* Clean Architectural Bottom Metadata Strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.32, ease: EASE_ENTER }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 border-t border-white/[0.08] font-mono text-[11px] sm:text-xs text-brand-subtle"
        >
          <span className="text-[#EAE8E3]/80">
            09 Shipped Systems · Desktop · Audio DSP · Applied AI · Mobile
          </span>
          <span className="text-brand-subtle">
            24.86° N, 67.00° E — Karachi
          </span>
        </motion.div>
      </motion.div>

      {/* Quiet Scroll Cue */}
      <motion.div
        style={{ opacity: scrollCueOpacity }}
        className="relative z-10 max-w-[90rem] mx-auto w-full pt-4 hidden sm:flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-brand-subtle/70"
      >
        <span>Move cursor to ripple terrain · Scroll to explore</span>
        <div className="flex items-center gap-2">
          <span>Scroll</span>
          <span className="relative w-8 h-[1px] bg-white/15 overflow-hidden">
            <motion.span
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-y-0 w-1/2 bg-brand-accent"
            />
          </span>
        </div>
      </motion.div>
    </section>
  );
}
