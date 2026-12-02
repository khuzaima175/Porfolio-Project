"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Search } from "lucide-react";
import { useLocalTime } from "@/lib/hooks/useLocalTime";
import { EASE_ENTER, SPRING_LAYOUT } from "@/lib/motion/tokens";
import { useScrollSpy } from "@/lib/hooks/useScrollSpy";
import { scrollToTarget } from "@/lib/utils/scroll";
import { TextRoll } from "@/components/ui/TextRoll";
import {
  isSoundEnabled,
  toggleSound,
  subscribeSound,
  playHoverTick,
  playClick,
} from "@/lib/audio/soundEngine";

interface SubnavProps {
  onOpenCommandPalette: () => void;
}

const SECTIONS = [
  { id: "storyboard", label: "Overview" },
  { id: "bento", label: "Work" },
  { id: "archive", label: "About" },
  { id: "method", label: "Principles" },
];

const ALL_SECTION_IDS = [
  "storyboard",
  "bento",
  "archive",
  "method",
  "contact",
];

export function Subnav({ onOpenCommandPalette }: SubnavProps) {
  const localTime = useLocalTime();
  const [visible, setVisible] = useState(true);
  const activeSection = useScrollSpy(ALL_SECTION_IDS, 0.35);
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
    return subscribeSound(setSoundOn);
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 32,
  });

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolledPastHero(currentScrollY > 300);

      if (currentScrollY <= 80) {
        setVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      const diff = currentScrollY - lastScrollY.current;
      if (diff > 10) {
        setVisible(false);
        lastScrollY.current = currentScrollY;
      } else if (diff < -10) {
        setVisible(true);
        lastScrollY.current = currentScrollY;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 pointer-events-none">
      <motion.nav
        aria-label="Primary navigation"
        initial={false}
        animate={{
          y: visible ? 0 : -80,
          opacity: visible ? 1 : 0,
        }}
        transition={{
          duration: 0.35,
          ease: EASE_ENTER,
        }}
        className={`relative w-full bg-[#0D0D0D]/88 backdrop-blur-md border-b border-white/[0.08] px-6 sm:px-10 md:px-14 transition-[padding] duration-300 ${
          isScrolledPastHero ? "py-2.5 sm:py-3" : "py-3.5 sm:py-4"
        } ${visible ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        <div className="max-w-[90rem] mx-auto flex items-center justify-between">
          {/* Left Wordmark */}
          <button
            onClick={() => {
              playClick();
              scrollToTarget(0);
            }}
            onMouseEnter={() => playHoverTick()}
            className="group text-xs sm:text-sm font-display font-semibold tracking-tight text-[#EAE8E3] hover:text-brand-accent transition-colors flex items-center py-1 min-h-[32px] cursor-pointer"
            data-cursor-interactive="true"
          >
            <TextRoll>Khuzaima Ahmed</TextRoll>
          </button>

          {/* Center Navigation Links with Hairline Active Underline */}
          <div className="hidden md:flex items-center space-x-2 text-xs sm:text-sm font-medium relative">
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    playClick();
                    scrollToTarget(sec.id);
                  }}
                  onMouseEnter={() => playHoverTick()}
                  className={`group relative px-3.5 py-2 transition-colors duration-200 z-10 cursor-pointer ${
                    isActive
                      ? "text-[#EAE8E3] font-medium"
                      : "text-brand-subtle hover:text-[#EAE8E3]"
                  }`}
                  data-cursor-interactive="true"
                >
                  <TextRoll>{sec.label}</TextRoll>
                  {isActive && (
                    <motion.div
                      layoutId="subnav-active-line"
                      transition={SPRING_LAYOUT}
                      className="absolute bottom-0 left-3.5 right-3.5 h-[1.5px] bg-brand-accent"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Controls: Time + Sound Equalizer + Quick Jump + Contact */}
          <div className="flex items-center space-x-2 sm:space-x-2.5">
            <div className="hidden xl:flex items-center space-x-2 font-mono text-xs text-brand-subtle px-2.5 py-1.5 rounded-sm bg-white/[0.03] border border-white/[0.08]">
              <span className="tabular-nums text-[#EAE8E3]/90">{localTime}</span>
              <span className="text-[10px] text-brand-accent">PKT</span>
            </div>

            <button
              type="button"
              onClick={() => toggleSound()}
              aria-label="Toggle UI sound effects"
              aria-pressed={soundOn}
              title={soundOn ? "Sound On" : "Sound Off"}
              className={`inline-flex items-center justify-center gap-0.5 w-8 h-8 rounded-sm border transition-colors cursor-pointer ${
                soundOn
                  ? "bg-brand-accent/15 border-brand-accent/45 text-brand-accent"
                  : "bg-white/[0.03] hover:bg-white/[0.08] border-white/[0.1] hover:border-white/25 text-brand-subtle hover:text-[#EAE8E3]"
              }`}
              data-cursor-interactive="true"
            >
              <span className="sr-only">{soundOn ? "Sound On" : "Sound Off"}</span>
              {[0.55, 1, 0.7].map((h, barIdx) => (
                <motion.span
                  key={barIdx}
                  animate={
                    soundOn
                      ? { scaleY: [0.45, h, 0.35, h] }
                      : { scaleY: 0.32 }
                  }
                  transition={
                    soundOn
                      ? {
                          duration: 0.75 + barIdx * 0.14,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                      : { duration: 0.2 }
                  }
                  className={`w-[2px] h-3.5 origin-bottom rounded-full ${
                    soundOn ? "bg-brand-accent" : "bg-current opacity-65"
                  }`}
                />
              ))}
            </button>

            <button
              onClick={() => {
                playClick();
                onOpenCommandPalette();
              }}
              aria-label="Open quick jump palette"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 h-8 rounded-sm bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.1] hover:border-white/25 text-brand-subtle hover:text-[#EAE8E3] transition-colors font-mono text-xs cursor-pointer"
              data-cursor-interactive="true"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">⌘K</span>
            </button>

            <button
              onClick={() => {
                playClick();
                scrollToTarget("contact");
              }}
              className="group inline-flex items-center space-x-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-sm bg-[#EAE8E3] hover:bg-brand-accent-light text-[#0D0D0D] text-xs sm:text-sm font-semibold tracking-tight transition-colors duration-200 active:scale-95 cursor-pointer"
              data-cursor-interactive="true"
            >
              <TextRoll>Contact</TextRoll>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Hairline Scroll Progress */}
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="absolute bottom-0 left-0 right-0 h-[1px] bg-brand-accent origin-left"
        />
      </motion.nav>
    </header>
  );
}
