"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Compass,
  Activity,
  Cpu,
  Layers,
  Sparkles,
  Terminal,
  ArrowRight,
  X,
  Flame,
  Mic,
  MapPin,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { PROJECTS, Project } from "@/lib/data/projects";
import { EASE_ENTER } from "@/lib/motion/tokens";
import { scrollToTarget } from "@/lib/utils/scroll";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectProject: (project: Project) => void;
}

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Project" | "Section";
  icon: typeof Compass;
  action: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  onSelectProject,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      if (typeof window !== "undefined" && (window as any).__lenis) {
        (window as any).__lenis.stop();
      }
      setTimeout(() => inputRef.current?.focus(), 50);
    } else if (typeof window !== "undefined" && (window as any).__lenis) {
      (window as any).__lenis.start();
    }
  }, [open]);

  const allCommands: CommandItem[] = [
    {
      id: "sec-overview",
      title: "Overview",
      subtitle: "Introduction and focus areas",
      category: "Section",
      icon: Sparkles,
      action: () => {
        scrollToTarget("storyboard");
        onOpenChange(false);
      },
    },
    {
      id: "sec-flagships",
      title: "Selected Work",
      subtitle: "Featured systems and additional projects",
      category: "Section",
      icon: Layers,
      action: () => {
        scrollToTarget("bento");
        onOpenChange(false);
      },
    },
    {
      id: "sec-archive",
      title: "About & Skills",
      subtitle: "Background and core engineering areas",
      category: "Section",
      icon: Compass,
      action: () => {
        scrollToTarget("archive");
        onOpenChange(false);
      },
    },
    {
      id: "sec-method",
      title: "Principles",
      subtitle: "How systems are designed and shipped",
      category: "Section",
      icon: Cpu,
      action: () => {
        scrollToTarget("method");
        onOpenChange(false);
      },
    },
    {
      id: "sec-contact",
      title: "Contact",
      subtitle: "Email, GitHub, and direct inquiry",
      category: "Section",
      icon: Terminal,
      action: () => {
        scrollToTarget("contact");
        onOpenChange(false);
      },
    },
    ...PROJECTS.map((proj) => ({
      id: `proj-${proj.id}`,
      title: proj.title,
      subtitle: `${proj.category} · ${proj.tagline}`,
      category: "Project" as const,
      icon:
        proj.id === "gnss-engine"
          ? Compass
          : proj.id === "audiosage"
          ? Activity
          : proj.id === "silent-auditor"
          ? Cpu
          : proj.id === "cinemavault"
          ? Layers
          : proj.id === "ai-learning-companion"
          ? GraduationCap
          : proj.id === "yt-tracker"
          ? TrendingUp
          : proj.id === "mobile-voice-notes"
          ? Mic
          : proj.id === "location-diary"
          ? MapPin
          : Flame,
      action: () => {
        onSelectProject(proj);
        onOpenChange(false);
      },
    })),
  ];

  const filteredCommands = allCommands.filter((cmd) => {
    const q = query.toLowerCase();
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  const handleArrowKeys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length)
      );
    } else if (e.key === "Enter" && filteredCommands[selectedIndex]) {
      e.preventDefault();
      filteredCommands[selectedIndex].action();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[110] flex items-start justify-center pt-20 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-[#080808]/85 backdrop-blur-md"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick navigation palette"
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.2, ease: EASE_ENTER }}
            className="relative w-full max-w-2xl bg-[#131313] border border-white/12 rounded-lg shadow-2xl overflow-hidden z-10 flex flex-col max-h-[70vh]"
          >
            <div className="flex items-center px-5 py-4 border-b border-white/[0.08] space-x-3 bg-[#171717]">
              <Search className="w-4 h-4 text-brand-accent flex-shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleArrowKeys}
                placeholder="Jump to a project or section..."
                className="w-full bg-transparent text-[#EAE8E3] placeholder:text-brand-subtle font-sans text-sm focus:outline-none"
              />
              <button
                onClick={() => onOpenChange(false)}
                aria-label="Close palette"
                className="p-1.5 rounded-sm hover:bg-white/10 text-brand-subtle hover:text-[#EAE8E3] transition-colors cursor-pointer"
                data-cursor-interactive="true"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              data-lenis-prevent="true"
              onWheel={(e) => e.stopPropagation()}
              className="overflow-y-auto p-2 space-y-1 custom-scrollbar"
            >
              {filteredCommands.length === 0 ? (
                <div className="py-12 text-center text-brand-subtle font-mono text-xs">
                  No matching projects or sections found.
                </div>
              ) : (
                filteredCommands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const isSelected = selectedIndex === idx;

                  return (
                    <button
                      type="button"
                      key={cmd.id}
                      onClick={cmd.action}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full text-left flex items-center justify-between px-4 py-3 rounded-md cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-white/[0.08] text-[#EAE8E3]"
                          : "text-brand-subtle hover:text-[#EAE8E3]"
                      }`}
                      data-cursor-interactive="true"
                    >
                      <div className="flex items-center space-x-3 truncate mr-3">
                        <div
                          className={`w-8 h-8 rounded-sm flex items-center justify-center flex-shrink-0 transition-colors ${
                            isSelected
                              ? "bg-brand-accent text-brand-ink"
                              : "bg-white/[0.05] text-brand-subtle"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="font-sans text-sm font-medium text-[#EAE8E3] truncate">
                            {cmd.title}
                          </div>
                          <div className="font-sans text-xs text-brand-subtle truncate">
                            {cmd.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-shrink-0 font-mono text-[10px]">
                        <span className="px-2 py-0.5 rounded-sm bg-white/[0.05] border border-white/[0.08] text-brand-subtle">
                          {cmd.category}
                        </span>
                        {isSelected && <ArrowRight className="w-3.5 h-3.5 text-brand-accent" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-5 py-2.5 bg-[#0D0D0D] border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-brand-subtle">
              <div className="flex items-center space-x-3">
                <span>
                  <kbd className="px-1.5 py-0.5 rounded-sm bg-white/10 text-[#EAE8E3]">↑↓</kbd> Navigate
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded-sm bg-white/10 text-[#EAE8E3]">↵</kbd> Open
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded-sm bg-white/10 text-[#EAE8E3]">ESC</kbd> Close
                </span>
              </div>
              <span>9 Projects</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
