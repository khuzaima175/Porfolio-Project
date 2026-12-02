"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { useLenis } from "@/lib/hooks/useLenis";
import { PROJECTS, Project } from "@/lib/data/projects";
import { Subnav } from "@/components/chrome/Subnav";
import { HeroStory } from "@/components/scenes/HeroStory";
import { BentoShowcase } from "@/components/scenes/BentoShowcase";
import { ProjectArchive } from "@/components/scenes/ProjectArchive";
import { EngineeringMethod } from "@/components/scenes/EngineeringMethod";
import { ContactSection } from "@/components/scenes/ContactSection";
import { ProjectModal } from "@/components/scenes/ProjectModal";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { StudioIntroCurtain } from "@/components/ui/StudioIntroCurtain";

export default function Home() {
  useLenis();

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen bg-[#0D0D0D] text-brand-text selection:bg-brand-accent/30 selection:text-[#EAE8E3]">
        <StudioIntroCurtain />
        <GrainOverlay />

        <CommandPalette
          open={commandPaletteOpen}
          onOpenChange={setCommandPaletteOpen}
          onSelectProject={(proj) => setSelectedProject(proj)}
        />

        <Subnav onOpenCommandPalette={() => setCommandPaletteOpen(true)} />

        <HeroStory />

        <BentoShowcase
          projects={PROJECTS}
          onSelectProject={(proj) => setSelectedProject(proj)}
        />

        <ProjectArchive onSelectProject={(proj) => setSelectedProject(proj)} />

        <EngineeringMethod />

        <ContactSection />

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </main>
    </MotionConfig>
  );
}
