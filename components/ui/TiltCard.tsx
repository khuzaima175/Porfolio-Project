"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  wrapperClassName?: string;
  spotlightColor?: string;
  maxTilt?: number;
  clickable?: boolean;
}

export function TiltCard({
  children,
  className = "",
  wrapperClassName = "",
  spotlightColor = "rgba(200, 182, 158, 0.08)",
  maxTilt = 3.5,
  clickable = false,
  ...props
}: TiltCardProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.5 };
  const smoothRotateX = useSpring(rotateX, springConfig);
  const smoothRotateY = useSpring(rotateY, springConfig);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-py * maxTilt * 2);
    rotateY.set(px * maxTilt * 2);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileTap={clickable ? { scale: 0.985 } : undefined}
      style={{
        rotateX: smoothRotateX,
        rotateY: smoothRotateY,
        transformPerspective: 1000,
      }}
      className={`transform-gpu ${wrapperClassName}`}
    >
      <SpotlightCard
        spotlightColor={spotlightColor}
        className={`h-full ${className}`}
        {...props}
      >
        {children}
      </SpotlightCard>
    </motion.div>
  );
}
