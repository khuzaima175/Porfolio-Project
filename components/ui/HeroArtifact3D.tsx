"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { playArtifactPulse } from "@/lib/audio/soundEngine";

export function HeroArtifact3D() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvasHost = canvasHostRef.current;
    if (!stage || !canvasHost) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const isMobile = isCoarsePointer || window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let roomEnv: RoomEnvironment | null = null;
    let rafId = 0;
    const disposables: Array<{ dispose: () => void }> = [];

    try {
      const width = stage.clientWidth || 460;
      const height = stage.clientHeight || 460;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        38,
        width / Math.max(1, height),
        0.1,
        100
      );
      camera.position.set(0, 0, 6.2);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75)
      );
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      canvasHost.appendChild(renderer.domElement);

      // Procedural PBR studio reflections (zero external HDRI)
      pmrem = new THREE.PMREMGenerator(renderer);
      roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;

      // Studio Lighting
      const keyLight = new THREE.DirectionalLight(0xddd0be, 3.0);
      keyLight.position.set(4, 4, 5);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(0xc8b69e, 5.5, 14);
      rimLight.position.set(-3.5, -2.5, 3.5);
      scene.add(rimLight);

      const topLight = new THREE.PointLight(0xeae8e3, 2.2, 12);
      topLight.position.set(0, 4, -3);
      scene.add(topLight);

      // Master Sculpture Group
      const artifactGroup = new THREE.Group();
      scene.add(artifactGroup);

      // 1. Core Matte-Carbon Sculpted Knot
      const knotGeo = new THREE.TorusKnotGeometry(
        0.88,
        0.25,
        isMobile ? 84 : 160,
        isMobile ? 16 : 28,
        2,
        3
      );
      const knotMat = new THREE.MeshPhysicalMaterial({
        color: 0x1a1917,
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.9,
      });
      const knotMesh = new THREE.Mesh(knotGeo, knotMat);
      artifactGroup.add(knotMesh);
      disposables.push(knotGeo, knotMat);

      // 2. Anodized Titanium Outer Gimbal
      const ring1Geo = new THREE.TorusGeometry(
        1.48,
        0.032,
        isMobile ? 12 : 24,
        isMobile ? 64 : 128
      );
      const ring1Mat = new THREE.MeshStandardMaterial({
        color: 0xc8b69e,
        metalness: 0.95,
        roughness: 0.2,
        envMapIntensity: 2.0,
      });
      const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.rotation.x = Math.PI * 0.34;
      ring1.rotation.y = Math.PI * 0.18;
      artifactGroup.add(ring1);
      disposables.push(ring1Geo, ring1Mat);

      // 3. Calibrated Chronograph Ring with 12 Brushed Index Ticks
      const ring2Group = new THREE.Group();
      const ring2Geo = new THREE.TorusGeometry(
        1.78,
        0.015,
        isMobile ? 10 : 16,
        isMobile ? 64 : 128
      );
      const ring2Mat = new THREE.MeshStandardMaterial({
        color: 0x3b3834,
        metalness: 0.88,
        roughness: 0.28,
      });
      ring2Group.add(new THREE.Mesh(ring2Geo, ring2Mat));
      disposables.push(ring2Geo, ring2Mat);

      const tickGeo = new THREE.BoxGeometry(0.025, 0.09, 0.025);
      const tickMat = new THREE.MeshStandardMaterial({
        color: 0xddd0be,
        metalness: 0.92,
        roughness: 0.18,
      });
      disposables.push(tickGeo, tickMat);

      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const tick = new THREE.Mesh(tickGeo, tickMat);
        tick.position.set(Math.cos(angle) * 1.78, Math.sin(angle) * 1.78, 0);
        tick.rotation.z = angle + Math.PI / 2;
        ring2Group.add(tick);
      }
      ring2Group.rotation.x = -Math.PI * 0.26;
      ring2Group.rotation.z = Math.PI * 0.2;
      artifactGroup.add(ring2Group);

      // 4. Frosted Refractive Glass Ring (single-pass translucent titanium on mobile to save GPU render target)
      const ring3Geo = new THREE.TorusGeometry(
        1.22,
        0.02,
        isMobile ? 10 : 16,
        isMobile ? 48 : 96
      );
      const ring3Mat = isMobile
        ? new THREE.MeshStandardMaterial({
            color: 0xeae8e3,
            transparent: true,
            opacity: 0.35,
            metalness: 0.9,
            roughness: 0.15,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xeae8e3,
            transmission: 0.82,
            roughness: 0.14,
            thickness: 0.5,
            ior: 1.45,
          });
      const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
      ring3.rotation.y = Math.PI * 0.42;
      artifactGroup.add(ring3);
      disposables.push(ring3Geo, ring3Mat);

      // 5. Orbital Titanium Micro-Particles
      const particleCount = isMobile ? 28 : 70;
      const particlePos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const r = 2.05 + Math.random() * 0.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        particlePos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        particlePos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        particlePos[i * 3 + 2] = r * Math.cos(phi);
      }
      const ptGeo = new THREE.BufferGeometry();
      ptGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));
      const ptMat = new THREE.PointsMaterial({
        color: 0xc8b69e,
        size: 0.03,
        transparent: true,
        opacity: 0.55,
      });
      const particles = new THREE.Points(ptGeo, ptMat);
      artifactGroup.add(particles);
      disposables.push(ptGeo, ptMat);

      const handleResize = () => {
        if (!renderer || !stage) return;
        const w = stage.clientWidth || 460;
        const h = stage.clientHeight || 460;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
        window.addEventListener("resize", handleResize);
        return () => {
          window.removeEventListener("resize", handleResize);
          disposables.forEach((d) => d.dispose());
          envRT?.dispose();
          roomEnv?.dispose();
          pmrem?.dispose();
          if (renderer) {
            renderer.domElement.remove();
            renderer.dispose();
          }
        };
      }

      // Interactive Physics & Choreography State
      let rotX = 0.18;
      let rotY = 0.25;
      let velX = 0;
      let velY = 0.004;
      let gazeX = 0;
      let gazeY = 0;
      let targetGazeX = 0;
      let targetGazeY = 0;
      let pulseEnergy = 0;

      let isDragging = false;
      let downX = 0;
      let downY = 0;
      let lastX = 0;
      let lastY = 0;
      let isIntersecting = true;
      let isTabVisible = true;
      const clock = new THREE.Clock();

      const handleStagePointerDown = (e: PointerEvent) => {
        downX = e.clientX;
        downY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (!isCoarsePointer && e.pointerType !== "touch") {
          isDragging = true;
        }
      };

      const handleWindowPointerMove = (e: PointerEvent) => {
        if (isCoarsePointer || e.pointerType === "touch") return;
        if (isDragging) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          velY = dx * 0.008;
          velX = dy * 0.008;
          rotY += velY;
          rotX += velX;
        } else {
          const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
          const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
          targetGazeY = nx * 0.28;
          targetGazeX = ny * 0.22;
        }
      };

      const handleStagePointerUp = (e: PointerEvent) => {
        const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
        isDragging = false;
        if (dist < 6) {
          pulseEnergy = 1.0;
          velY += 0.045;
          velX += 0.015;
          playArtifactPulse();
        }
      };

      const handleWindowPointerUp = () => {
        isDragging = false;
      };

      const observer = new IntersectionObserver(
        ([entry]) => {
          isIntersecting = entry.isIntersecting;
        },
        { rootMargin: "120px" }
      );
      observer.observe(stage);

      const handleVisibility = () => {
        isTabVisible = document.visibilityState === "visible";
      };

      stage.addEventListener("pointerdown", handleStagePointerDown);
      stage.addEventListener("pointerup", handleStagePointerUp);
      window.addEventListener("pointermove", handleWindowPointerMove, {
        passive: true,
      });
      window.addEventListener("pointerup", handleWindowPointerUp);
      window.addEventListener("resize", handleResize);
      document.addEventListener("visibilitychange", handleVisibility);

      let lastFrameMs = 0;

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        if (!isIntersecting || !isTabVisible || !renderer) return;

        const nowMs = performance.now();
        if (isMobile && nowMs - lastFrameMs < 26) return;
        lastFrameMs = nowMs;

        const elapsed = clock.getElapsedTime();
        const scrollT = Math.min(
          1,
          Math.max(0, window.scrollY / Math.max(1, window.innerHeight))
        );

        gazeX += (targetGazeX - gazeX) * 0.06;
        gazeY += (targetGazeY - gazeY) * 0.06;

        if (!isDragging) {
          velY += (0.004 - velY) * 0.035;
          velX *= 0.92;
          rotY += velY;
          rotX += velX;
        }

        pulseEnergy *= 0.92;

        // Apply composite motion
        artifactGroup.position.y = Math.sin(elapsed * 1.4) * 0.09;
        artifactGroup.rotation.x = rotX + gazeX + scrollT * 0.45;
        artifactGroup.rotation.y = rotY + gazeY + scrollT * 0.85;

        // Gimbal counter-rotations & scroll/pulse radial expansion
        const expandScale = 1 + scrollT * 0.28 + pulseEnergy * 0.16;
        ring1.scale.setScalar(expandScale);
        ring2Group.scale.setScalar(1 + scrollT * 0.22 + pulseEnergy * 0.2);
        ring3.scale.setScalar(1 + scrollT * 0.16 + pulseEnergy * 0.12);

        ring1.rotation.z += 0.0045 + pulseEnergy * 0.02;
        ring2Group.rotation.z -= 0.003 + pulseEnergy * 0.015;
        ring3.rotation.x += 0.005 + pulseEnergy * 0.02;
        particles.rotation.y -= 0.0018;

        rimLight.intensity = 5.5 + pulseEnergy * 5.0;

        renderer.render(scene, camera);
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        cancelAnimationFrame(rafId);
        observer.disconnect();
        stage.removeEventListener("pointerdown", handleStagePointerDown);
        stage.removeEventListener("pointerup", handleStagePointerUp);
        window.removeEventListener("pointermove", handleWindowPointerMove);
        window.removeEventListener("pointerup", handleWindowPointerUp);
        window.removeEventListener("resize", handleResize);
        document.removeEventListener("visibilitychange", handleVisibility);
        disposables.forEach((d) => d.dispose());
        envRT?.dispose();
        roomEnv?.dispose();
        pmrem?.dispose();
        if (renderer) {
          renderer.domElement.remove();
          renderer.dispose();
        }
      };
    } catch {
      setFallbackMode(true);
      return undefined;
    }
  }, []);

  return (
    <div
      ref={stageRef}
      data-cursor-interactive="true"
      className="relative w-full h-full min-h-[320px] flex items-center justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing"
    >
      {/* Subtle Ambient Warm Sand Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(200,182,158,0.14) 0%, rgba(200,182,158,0.03) 48%, transparent 72%)",
          }}
        />
      </div>

      {fallbackMode ? (
        <div
          aria-hidden="true"
          className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-brand-accent/40 flex items-center justify-center"
        >
          <div className="w-40 h-40 rounded-full border border-white/20 rotate-45 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#23211E] to-[#0D0D0D] border border-brand-accent/50" />
          </div>
        </div>
      ) : (
        <div
          ref={canvasHostRef}
          aria-hidden="true"
          className="w-full h-full pointer-events-none"
        />
      )}

      {/* Minimalist Architectural Caption */}
      <span className="pointer-events-none absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.18em] uppercase text-brand-subtle/75 whitespace-nowrap">
        <span className="md:hidden">TAP TO PULSE</span>
        <span className="hidden md:inline">DRAG TO ORBIT · CLICK TO PULSE</span>
      </span>
    </div>
  );
}
