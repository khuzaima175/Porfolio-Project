"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface PrincipleItem {
  num: string;
  title: string;
  subtitle: string;
  desc: string;
}

const PRINCIPLES: PrincipleItem[] = [
  {
    num: "01",
    title: "Zero Bloat",
    subtitle: "Fast, lightweight execution",
    desc: "Software should stay out of your way. I optimize background tools and interfaces so they feel instant and never slow down your machine.",
  },
  {
    num: "02",
    title: "Measured, Not Guessed",
    subtitle: "Proven against real data",
    desc: "Every optimization is tested against real-world data. If a simpler, deterministic approach outperforms a complex model, I ship what works reliably.",
  },
  {
    num: "03",
    title: "Private by Default",
    subtitle: "Local-first data ownership",
    desc: "Personal tools should keep personal data on your own device whenever possible — fast local storage, instant offline search, zero unnecessary tracking.",
  },
  {
    num: "04",
    title: "Built for Efficiency",
    subtitle: "Low latency & lower cost",
    desc: "From compact AI prompts to consolidated database queries, I design systems to minimize latency, API costs, and wasted compute.",
  },
];

function StackingPrincipleCard({
  item,
  index,
  total,
  scrollYProgress,
}: {
  item: PrincipleItem;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}) {
  const start = index / total;
  const targetScale = 1 - (total - 1 - index) * 0.035;
  const scale = useTransform(scrollYProgress, [start, 1], [1, targetScale]);
  const rotateX = useTransform(scrollYProgress, [start, 1], [0, index === total - 1 ? 0 : -2]);

  return (
    <motion.div
      style={{
        scale,
        rotateX,
        transformPerspective: 1200,
        top: `calc(6.5rem + ${index * 1.4}rem)`,
      }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="sticky origin-top"
    >
      <SpotlightCard
        className="rounded-lg p-7 sm:p-10 bg-[#141414]/95 md:bg-[#141414]/88 md:backdrop-blur-md border-white/[0.1] hover:border-brand-accent/35 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.95)]"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5 flex items-start gap-5">
            <span className="font-display text-4xl sm:text-5xl font-semibold text-white/[0.12] tabular-nums leading-none select-none">
              {item.num}
            </span>
            <div className="space-y-1">
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#EAE8E3] tracking-tight">
                {item.title}
              </h3>
              <span className="block font-mono text-xs text-brand-accent">
                {item.subtitle}
              </span>
            </div>
          </div>

          <p className="md:col-span-7 text-brand-subtle text-sm sm:text-base leading-relaxed">
            {item.desc}
          </p>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}

export function EngineeringMethod() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const bgParallaxY = useTransform(sectionProgress, [0, 1], ["-6%", "6%"]);

  return (
    <section
      id="method"
      ref={sectionRef}
      className="relative overflow-clip py-24 sm:py-32 px-6 sm:px-10 md:px-14 w-full border-t border-white/[0.08] bg-[#0D0D0D]"
    >
      {/* Architectural Fluted-Glass & Concrete Studio Backdrop */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgParallaxY }}
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <img
          src="/images/bg/principles-monolith.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-[112%] object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-[#0D0D0D]/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D] via-transparent to-[#0D0D0D]" />
      </motion.div>

      <div className="relative z-10 max-w-[90rem] mx-auto space-y-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <Reveal variant="slide-right">
              <span className="text-xs font-mono uppercase tracking-widest text-brand-accent block">
                03 / Principles
              </span>
            </Reveal>
            <Reveal variant="mask-up" delay={0.05}>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tightest-editorial text-[#EAE8E3] leading-tight">
                How I approach{" "}
                <span className="text-[#918E88]">building.</span>
              </h2>
            </Reveal>
          </div>

          <div className="space-y-2.5 max-w-sm w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-brand-subtle leading-relaxed">
              Four practical standards behind every system and application I ship.
            </p>
            <div className="flex items-center gap-2 font-mono text-[10px] text-brand-subtle">
              <span>01</span>
              <div className="flex-1 h-[2px] bg-white/[0.1] overflow-hidden min-w-[120px]">
                <motion.div
                  style={{ scaleX: scrollYProgress }}
                  className="h-full bg-brand-accent origin-left"
                />
              </div>
              <span>04</span>
            </div>
          </div>
        </div>

        <div ref={containerRef} className="space-y-8 relative pb-6">
          {PRINCIPLES.map((item, idx) => (
            <StackingPrincipleCard
              key={item.num}
              item={item}
              index={idx}
              total={PRINCIPLES.length}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
