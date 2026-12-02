"use client";

import { useState, useEffect, useRef } from "react";
import { Cpu, Clock, Zap, Play, Pause, Mic } from "lucide-react";

interface TimeBlock {
  hour: number;
  label: string;
  type: "focus" | "meeting" | "idle" | "rest";
  windowTitle: string;
  cpu: string;
  audioActive: boolean;
  afkRelaxed: boolean;
}

export function SensoryRibbon() {
  const [selectedHour, setSelectedHour] = useState<number>(14);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  // Auto-playhead sweep across the 24-hour day
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setSelectedHour((prev) => (prev + 1) % 24);
    }, 1000);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  // 24-hour synthetic timeline demonstrating daily tracking
  const blocks: TimeBlock[] = Array.from({ length: 24 }, (_, i) => {
    if (i >= 0 && i < 8) {
      return {
        hour: i,
        label: `${i.toString().padStart(2, "0")}:00`,
        type: "rest",
        windowTitle: "System Standby (UTC-anchored time.monotonic)",
        cpu: "0.0%",
        audioActive: false,
        afkRelaxed: false,
      };
    } else if (i === 10 || i === 11) {
      return {
        hour: i,
        label: `${i.toString().padStart(2, "0")}:00`,
        type: "meeting",
        windowTitle: "meet.google.com/xyz-arch-review — CoreAudio Stream Active",
        cpu: "0.0%",
        audioActive: true,
        afkRelaxed: true,
      };
    } else if (i === 13) {
      return {
        hour: i,
        label: `${i.toString().padStart(2, "0")}:00`,
        type: "idle",
        windowTitle: "Lunch / AFK (Retroactively Reattributed)",
        cpu: "0.0%",
        audioActive: false,
        afkRelaxed: false,
      };
    } else if (i >= 9 && i <= 17) {
      return {
        hour: i,
        label: `${i.toString().padStart(2, "0")}:00`,
        type: "focus",
        windowTitle: "nvim [gnss_fusion.py] · PowerShell Terminal (Win32 ctypes)",
        cpu: "0.0%",
        audioActive: false,
        afkRelaxed: false,
      };
    } else {
      return {
        hour: i,
        label: `${i.toString().padStart(2, "0")}:00`,
        type: "focus",
        windowTitle: "Cursor IDE · Vite Dev Server · Local LLM Pipeline",
        cpu: "0.0%",
        audioActive: false,
        afkRelaxed: false,
      };
    }
  });

  const current = blocks.find((b) => b.hour === selectedHour) || blocks[14];

  const ribbonRef = useRef<HTMLDivElement | null>(null);

  const handleTouchScrub = (clientX: number) => {
    if (!ribbonRef.current) return;
    const rect = ribbonRef.current.getBoundingClientRect();
    const clampedX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const fraction = clampedX / rect.width;
    const hour = Math.min(23, Math.max(0, Math.floor(fraction * 24)));
    setSelectedHour(hour);
    setIsAutoPlaying(false);
  };

  return (
    <div className="pro-card rounded-3xl p-6 sm:p-8 mt-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 font-mono text-xs text-brand-blue">
            <Zap className="w-3.5 h-3.5" />
            <span>THE SILENT AI AUDITOR // SENSORY ENGINE</span>
          </div>
          <h3 className="font-sans text-xl sm:text-2xl font-bold text-white mt-1 tracking-tight-editorial">
            24-Hour Biological Day Ribbon & Zero-CPU Engine
          </h3>
        </div>

        <div className="flex items-center space-x-3 font-mono text-xs">
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white hover:border-brand-blue transition-colors min-h-[36px]"
            data-cursor-interactive="true"
          >
            {isAutoPlaying ? <Pause className="w-3 h-3 text-brand-blue" /> : <Play className="w-3 h-3 text-emerald-400" />}
            <span>{isAutoPlaying ? "PAUSE SWEEP" : "AUTO SWEEP"}</span>
          </button>

          <div className="flex items-center space-x-1.5 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full">
            <Cpu className="w-3 h-3 text-brand-blue" />
            <span className="text-brand-subtle">CPU:</span>
            <span className="text-emerald-400 font-bold tabular-nums">0.0% IMPACT</span>
          </div>
        </div>
      </div>

      {/* 24-Hour Interactive Ribbon */}
      <div className="my-6">
        <div className="text-[11px] font-mono text-brand-subtle mb-2 flex justify-between">
          <span>00:00 (MIDNIGHT)</span>
          <span className="hidden sm:inline">SCRUB 24H BIOLOGICAL DAY TO INSPECT TELEMETRY</span>
          <span className="sm:hidden">SLIDE TO SCRUB</span>
          <span>23:59</span>
        </div>

        <div
          ref={ribbonRef}
          onTouchStart={(e) => {
            if (e.touches[0]) handleTouchScrub(e.touches[0].clientX);
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) handleTouchScrub(e.touches[0].clientX);
          }}
          className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-0.5 sm:gap-1 h-14 sm:h-12 bg-black/60 p-1 border border-white/10 rounded-2xl touch-none select-none"
        >
          {blocks.map((b) => {
            const isSelected = b.hour === selectedHour;
            let bgColor = "bg-white/10";
            if (b.type === "focus") bgColor = "bg-white";
            else if (b.type === "meeting") bgColor = "bg-neutral-400";
            else if (b.type === "idle") bgColor = "bg-neutral-700";
            else if (b.type === "rest") bgColor = "bg-white/[0.06]";

            return (
              <button
                key={b.hour}
                onClick={() => {
                  setSelectedHour(b.hour);
                  setIsAutoPlaying(false);
                }}
                onMouseEnter={() => {
                  if (!isAutoPlaying) setSelectedHour(b.hour);
                }}
                className={`relative h-full rounded-sm transition-all ${bgColor} ${
                  isSelected ? "ring-2 ring-white z-10 scale-105" : "hover:opacity-80"
                }`}
                title={`${b.label} - ${b.type.toUpperCase()}`}
                data-cursor-interactive="true"
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-6 mt-3 font-mono text-[11px] text-brand-subtle">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-white" />
            <span>High-Speed Engineering Flow</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-neutral-400" />
            <span>CoreAudio Muted/Silent Meeting (AFK Relaxed)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-neutral-700" />
            <span>Retroactive AFK Interval</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-white/[0.06] border border-white/15" />
            <span>System Standby / Rest</span>
          </div>
        </div>
      </div>

      {/* Selected Hour Telemetry Inspector Card */}
      <div className="p-5 bg-white/[0.03] border border-white/10 rounded-2xl font-mono text-xs space-y-2">
        <div className="flex items-center justify-between text-brand-subtle pb-2 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Clock className="w-3.5 h-3.5 text-brand-blue" />
            <span className="text-white font-semibold">{current.label} UTC+5</span>
            <span className="uppercase text-brand-blue font-medium">[{current.type}]</span>
          </div>
          <span>ATOMIC WIN32 CTYPES POLLING // 5000ms INTERVAL</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div>
            <div className="text-brand-subtle text-[10px]">FOREGROUND WINDOW TITLE</div>
            <div className="text-white truncate font-medium mt-0.5">{current.windowTitle}</div>
          </div>
          <div>
            <div className="text-brand-subtle text-[10px]">COREAUDIO INSPECTION (PYCAW)</div>
            <div className="text-white flex items-center space-x-1.5 mt-0.5">
              <Mic className="w-3 h-3 text-brand-blue" />
              <span>{current.audioActive ? "Active Audio Stream Detected" : "No Audio Stream"}</span>
            </div>
          </div>
          <div>
            <div className="text-brand-subtle text-[10px]">AFK BOUNDARY RELAXATION</div>
            <div className="text-white mt-0.5">
              {current.afkRelaxed ? "Extended to 30m (Meeting Mode)" : "Standard 5m Threshold"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
