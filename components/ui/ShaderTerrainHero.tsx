"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScrollVel;

  varying vec2 vUv;
  varying float vElevation;
  varying float vCursorDist;

  void main() {
    vUv = uv;
    vec4 modelPos = modelMatrix * vec4(position, 1.0);

    // Multi-octave organic swells
    float waveA = sin(modelPos.x * 0.62 + uTime * 0.55) * cos(modelPos.y * 0.72 + uTime * 0.42) * 0.34;
    float waveB = sin(modelPos.x * 1.35 - uTime * 0.38 + modelPos.y * 0.85) * 0.14;
    float scrollBoost = 1.0 + clamp(abs(uScrollVel) * 0.65, 0.0, 0.9);

    // Cursor Gaussian swell + concentric ripple
    float dist = distance(modelPos.xy, uMouse);
    vCursorDist = dist;
    float radius = 3.2;
    float falloff = smoothstep(radius, 0.0, dist);
    float ripple = sin(dist * 3.8 - uTime * 4.2) * falloff * 0.24;
    float swell = falloff * 0.38;

    float elevation = (waveA + waveB) * scrollBoost + ripple + swell;
    modelPos.z += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * viewMatrix * modelPos;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec2 uMouse;

  varying vec2 vUv;
  varying float vElevation;
  varying float vCursorDist;

  void main() {
    // Topographic contour isolines
    float contourCoord = vElevation * 11.0;
    float contourDist = abs(fract(contourCoord - 0.5) - 0.5) / max(fwidth(contourCoord), 0.0001);
    float contourLine = 1.0 - smoothstep(0.0, 1.35, contourDist);

    // Fine architectural coordinate grid
    vec2 gridCoord = vUv * vec2(44.0, 28.0);
    vec2 gridDeriv = max(fwidth(gridCoord), vec2(0.0001));
    vec2 gridDist = abs(fract(gridCoord - 0.5) - 0.5) / gridDeriv;
    float gridLine = 1.0 - min(min(gridDist.x, gridDist.y), 1.0);

    // Base Warm Matte Carbon + Brushed Graphite + Anodized Titanium palette
    vec3 baseSlate = vec3(0.051, 0.051, 0.051);
    vec3 ridgeColor = vec3(0.11, 0.106, 0.098);
    vec3 steelAccent = vec3(0.784, 0.714, 0.620);

    float ridgeFactor = smoothstep(-0.35, 0.55, vElevation);
    float cursorGlow = smoothstep(3.0, 0.0, vCursorDist);

    vec3 color = mix(baseSlate, ridgeColor, ridgeFactor * 0.7);
    color = mix(color, steelAccent, contourLine * (0.14 + ridgeFactor * 0.25 + cursorGlow * 0.38));
    color += steelAccent * gridLine * (0.04 + cursorGlow * 0.08);

    // Soft radial vignette so mesh melts seamlessly into #0D0D0D
    float edgeX = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
    float edgeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    float alpha = edgeX * edgeY * 0.92;

    gl_FragColor = vec4(color, alpha);
  }
`;

export function ShaderTerrainHero() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (isCoarsePointer || window.innerWidth < 768) {
      setFallbackMode(true);
      return undefined;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let rafId = 0;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
      camera.position.set(0, -1.6, 5.2);
      camera.lookAt(0, 0.4, 0);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      geometry = new THREE.PlaneGeometry(18, 12, 96, 64);
      material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uScrollVel: { value: 0 },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -0.35;
      scene.add(mesh);

      const targetMouse = new THREE.Vector2(0, 0);
      const currentMouse = new THREE.Vector2(0, 0);
      let lastScrollY = window.scrollY;
      let targetScrollVel = 0;
      let currentScrollVel = 0;
      let isIntersecting = true;
      let isTabVisible = true;
      const clock = new THREE.Clock();

      const handlePointerMove = (e: PointerEvent) => {
        if (isCoarsePointer || e.pointerType === "touch") return;
        const rect = container.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        targetMouse.set(nx * 6.5, ny * 4.2);
      };

      const handleScroll = () => {
        const dy = window.scrollY - lastScrollY;
        lastScrollY = window.scrollY;
        targetScrollVel = Math.min(1.5, Math.abs(dy) * 0.025);
      };

      const handleResize = () => {
        if (!renderer || !container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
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
      observer.observe(container);

      const handleVisibility = () => {
        isTabVisible = document.visibilityState === "visible";
      };

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
        window.addEventListener("resize", handleResize);
        return () => {
          observer.disconnect();
          window.removeEventListener("resize", handleResize);
          geometry?.dispose();
          material?.dispose();
          if (renderer) {
            renderer.domElement.remove();
            renderer.dispose();
          }
        };
      }

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleResize);
      document.addEventListener("visibilitychange", handleVisibility);

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        if (!isIntersecting || !isTabVisible || !renderer || !material) return;

        currentMouse.lerp(targetMouse, 0.08);
        targetScrollVel *= 0.9;
        currentScrollVel += (targetScrollVel - currentScrollVel) * 0.12;

        material.uniforms.uTime.value = clock.getElapsedTime();
        material.uniforms.uMouse.value.copy(currentMouse);
        material.uniforms.uScrollVel.value = currentScrollVel;

        renderer.render(scene, camera);
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        cancelAnimationFrame(rafId);
        observer.disconnect();
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleResize);
        document.removeEventListener("visibilitychange", handleVisibility);
        geometry?.dispose();
        material?.dispose();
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

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(200,182,158,0.22) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
