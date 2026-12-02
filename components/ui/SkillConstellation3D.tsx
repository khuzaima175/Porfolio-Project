"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export interface ConstellationSkill {
  name: string;
  category: "Systems" | "AI & Backend" | "Web & Mobile";
  projectId: string;
  projectLabel: string;
}

interface SkillConstellation3DProps {
  skills: ConstellationSkill[];
  activeCategory: "All" | "Systems" | "AI & Backend" | "Web & Mobile";
  hoveredSkillName: string | null;
  onHoverSkill: (skill: ConstellationSkill | null) => void;
  onSelectSkill: (skill: ConstellationSkill) => void;
}

export function SkillConstellation3D({
  skills,
  activeCategory,
  hoveredSkillName,
  onHoverSkill,
  onSelectSkill,
}: SkillConstellation3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [isMobileView, setIsMobileView] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobileView(
        window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768
      );
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Mutable animation state (zero React re-renders per frame)
  const activeCategoryRef = useRef(activeCategory);
  const hoveredNameRef = useRef(hoveredSkillName);
  activeCategoryRef.current = activeCategory;
  hoveredNameRef.current = hoveredSkillName;

  // Compute Fibonacci sphere unit vectors once
  const sphereVectors = useMemo(() => {
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const n = skills.length;
    return skills.map((_, i) => {
      const y = 1 - (i / Math.max(1, n - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;
      return { x, y, z };
    });
  }, [skills]);

  useEffect(() => {
    if (isMobileView) return undefined;
    const stage = stageRef.current;
    const canvasHost = canvasHostRef.current;
    if (!stage || !canvasHost) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let globeGroup: THREE.Group | null = null;
    const disposables: Array<{ dispose: () => void }> = [];

    try {
      const w = stage.clientWidth || 500;
      const h = stage.clientHeight || 420;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, w / Math.max(1, h), 0.1, 100);
      camera.position.set(0, 0, 6.2);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      canvasHost.appendChild(renderer.domElement);

      globeGroup = new THREE.Group();
      scene.add(globeGroup);

      // Core Wireframe Icosahedron
      const icoGeo = new THREE.IcosahedronGeometry(1.75, 2);
      const icoMat = new THREE.MeshBasicMaterial({
        color: 0xc8b69e,
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      });
      globeGroup.add(new THREE.Mesh(icoGeo, icoMat));
      disposables.push(icoGeo, icoMat);

      // Orbital Ring 1
      const ringGeo1 = new THREE.TorusGeometry(2.15, 0.008, 8, 96);
      const ringMat1 = new THREE.MeshBasicMaterial({
        color: 0xc8b69e,
        transparent: true,
        opacity: 0.2,
      });
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = Math.PI * 0.36;
      ring1.rotation.y = Math.PI * 0.15;
      globeGroup.add(ring1);
      disposables.push(ringGeo1, ringMat1);

      // Orbital Ring 2
      const ringGeo2 = new THREE.TorusGeometry(2.35, 0.006, 8, 96);
      const ringMat2 = new THREE.MeshBasicMaterial({
        color: 0xeae8e3,
        transparent: true,
        opacity: 0.11,
      });
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = -Math.PI * 0.28;
      ring2.rotation.z = Math.PI * 0.25;
      globeGroup.add(ring2);
      disposables.push(ringGeo2, ringMat2);

      // Subtle Ambient Star Particles
      const particleCount = 110;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const r = 1.9 + Math.random() * 1.4;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      const ptGeo = new THREE.BufferGeometry();
      ptGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const ptMat = new THREE.PointsMaterial({
        color: 0xc8b69e,
        size: 0.035,
        transparent: true,
        opacity: 0.42,
      });
      globeGroup.add(new THREE.Points(ptGeo, ptMat));
      disposables.push(ptGeo, ptMat);
    } catch {
      // Fallback runs cleanly via DOM 3D math projection
      renderer = null;
    }

    let rotX = 0.24;
    let rotY = 0.35;
    let velX = 0;
    let velY = 0.0035;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let isIntersecting = true;
    let isTabVisible = true;
    let rafId = 0;

    const handlePointerDown = (e: PointerEvent) => {
      if (isCoarsePointer || e.pointerType === "touch") return;
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging || isCoarsePointer || e.pointerType === "touch") return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velY = dx * 0.0065;
      velX = dy * 0.0065;
      rotY += velY;
      rotX += velX;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handleResize = () => {
      if (!renderer || !camera || !stage) return;
      const w = stage.clientWidth || 500;
      const h = stage.clientHeight || 420;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
      },
      { rootMargin: "100px" }
    );
    observer.observe(stage);

    const handleVisibility = () => {
      isTabVisible = document.visibilityState === "visible";
    };

    stage.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    const projectAndRender = () => {
      const w = stage.clientWidth || 500;
      const h = stage.clientHeight || 420;
      const radiusPx = Math.min(w, h) * 0.365;
      const cx = w * 0.5;
      const cy = h * 0.5;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const catFilter = activeCategoryRef.current;
      const hovName = hoveredNameRef.current;

      for (let i = 0; i < sphereVectors.length; i++) {
        const el = nodeRefs.current[i];
        if (!el) continue;

        const v = sphereVectors[i];
        // Rotate around Y then X
        const x1 = v.x * cosY - v.z * sinY;
        const z1 = v.x * sinY + v.z * cosY;
        const y2 = v.y * cosX - z1 * sinX;
        const z2 = v.y * sinX + z1 * cosX;

        const perspective = 3.2 / (3.2 - z2);
        const screenX = cx + x1 * radiusPx * perspective;
        const screenY = cy + y2 * radiusPx * perspective;

        const depthNorm = (z2 + 1) * 0.5; // 0 (back) -> 1 (front)
        const baseScale = 0.72 + depthNorm * 0.36;
        const baseOpacity = 0.26 + depthNorm * 0.74;

        const skill = skills[i];
        const matchesFilter = catFilter === "All" || skill.category === catFilter;
        const isHovered = hovName === skill.name;

        const finalOpacity = isHovered
          ? 1
          : matchesFilter
          ? baseOpacity
          : baseOpacity * 0.25;
        const finalScale = isHovered ? Math.max(1.08, baseScale * 1.12) : baseScale;

        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${finalScale.toFixed(3)})`;
        el.style.opacity = finalOpacity.toFixed(3);
        el.style.zIndex = isHovered ? "40" : String(Math.round(depthNorm * 20) + 5);
        el.style.pointerEvents = matchesFilter ? "auto" : "none";
      }

      if (globeGroup && renderer && scene && camera) {
        globeGroup.rotation.x = rotX;
        globeGroup.rotation.y = rotY;
        renderer.render(scene, camera);
      }
    };

    if (prefersReducedMotion) {
      projectAndRender();
      return () => {
        observer.disconnect();
        stage.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
        window.removeEventListener("resize", handleResize);
        document.removeEventListener("visibilitychange", handleVisibility);
        disposables.forEach((d) => d.dispose());
        if (renderer) {
          renderer.domElement.remove();
          renderer.dispose();
        }
      };
    }

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isIntersecting || !isTabVisible) return;

      if (!isDragging) {
        // Gentle idle drift, slows down when hovering a node for easy clicking
        const targetIdleY = hoveredNameRef.current ? 0.0007 : 0.0032;
        velY += (targetIdleY - velY) * 0.04;
        velX *= 0.92;
        rotY += velY;
        rotX += velX;
      }

      projectAndRender();
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      stage.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.domElement.remove();
        renderer.dispose();
      }
    };
  }, [skills, sphereVectors, isMobileView]);

  if (isMobileView) {
    const filteredSkills = skills.filter(
      (s) => activeCategory === "All" || s.category === activeCategory
    );

    return (
      <div className="relative z-10 grid grid-cols-2 gap-2.5 p-4 sm:p-5 w-full">
        {filteredSkills.map((skill) => (
          <button
            key={skill.name}
            type="button"
            onClick={() => onSelectSkill(skill)}
            className="min-h-[54px] px-3.5 py-2.5 rounded-sm bg-[#161616]/90 border border-white/[0.1] hover:border-brand-accent/40 active:scale-[0.98] text-left transition-all cursor-pointer flex flex-col justify-center"
            data-cursor-interactive="true"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EAE8E3]">
              <span className="w-1.5 h-1.5 rounded-sm bg-brand-accent flex-shrink-0" />
              <span className="truncate">{skill.name}</span>
            </span>
            <span className="font-mono text-[10px] text-brand-subtle truncate mt-0.5 pl-3">
              {skill.projectLabel}
            </span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className="relative w-full h-full min-h-[380px] sm:min-h-[440px] select-none touch-pan-y cursor-grab active:cursor-grabbing overflow-hidden"
    >
      {/* Ambient Radial Center Glow + Fallback Ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] rounded-full border border-brand-accent/15"
          style={{
            background:
              "radial-gradient(circle, rgba(200,182,158,0.10) 0%, rgba(200,182,158,0.03) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* Three.js Wireframe Canvas */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />

      {/* 3D Projected Interactive Skill Nodes */}
      {skills.map((skill, idx) => {
        const isMatched =
          activeCategory === "All" || skill.category === activeCategory;
        const isHovered = hoveredSkillName === skill.name;

        return (
          <button
            key={skill.name}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            type="button"
            onMouseEnter={() => onHoverSkill(skill)}
            onMouseLeave={() => onHoverSkill(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSkill(skill);
            }}
            className={`absolute top-0 left-0 px-3 py-1.5 rounded-sm text-xs sm:text-[13px] font-medium whitespace-nowrap border transition-colors duration-200 cursor-pointer backdrop-blur-md ${
              isHovered
                ? "bg-[#EAE8E3] text-[#0D0D0D] border-[#EAE8E3] shadow-[0_0_24px_rgba(200,182,158,0.38)] font-semibold"
                : isMatched
                ? "bg-[#161616]/90 text-[#EAE8E3] border-brand-accent/35 hover:border-brand-accent"
                : "bg-[#121212]/60 text-brand-subtle border-white/[0.08]"
            }`}
            data-cursor-interactive="true"
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-sm ${
                  isHovered
                    ? "bg-[#0D0D0D]"
                    : isMatched
                    ? "bg-brand-accent"
                    : "bg-white/25"
                }`}
              />
              <span>{skill.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
