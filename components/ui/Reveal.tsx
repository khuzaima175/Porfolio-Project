"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { EASE_ENTER, DUR_ENTER } from "@/lib/motion/tokens";

export type RevealVariant =
  | "mask-up"
  | "clip-reveal"
  | "rise"
  | "blur-rise"
  | "slide-left"
  | "slide-right"
  | "fade";

interface RevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  containerClassName?: string;
  once?: boolean;
  margin?: string;
}

export function Reveal({
  children,
  variant = "rise",
  delay = 0,
  duration = DUR_ENTER,
  className = "",
  containerClassName = "",
  once = true,
  margin = "-40px",
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { once, margin: margin as any });

  if (variant === "mask-up") {
    return (
      <div ref={ref} className={`overflow-hidden ${containerClassName}`}>
        <motion.div
          initial={{ y: "105%", opacity: 0 }}
          animate={isInView ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
          transition={{ duration, delay, ease: EASE_ENTER }}
          className={className}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  if (variant === "clip-reveal") {
    return (
      <motion.div
        ref={ref}
        initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0.4 }}
        animate={
          isInView
            ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
            : { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.4 }
        }
        transition={{ duration, delay, ease: EASE_ENTER }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "slide-left") {
    return (
      <div ref={ref} className={`overflow-hidden ${containerClassName}`}>
        <motion.div
          initial={{ x: 28, opacity: 0 }}
          animate={isInView ? { x: 0, opacity: 1 } : { x: 28, opacity: 0 }}
          transition={{ duration, delay, ease: EASE_ENTER }}
          className={className}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  if (variant === "slide-right") {
    return (
      <div ref={ref} className={`overflow-hidden ${containerClassName}`}>
        <motion.div
          initial={{ x: -28, opacity: 0 }}
          animate={isInView ? { x: 0, opacity: 1 } : { x: -28, opacity: 0 }}
          transition={{ duration, delay, ease: EASE_ENTER }}
          className={className}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  if (variant === "fade") {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration, delay, ease: EASE_ENTER }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  // Default "rise" (and backwards-compatible "blur-rise" alias) — pure compositor transform + opacity
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration, delay, ease: EASE_ENTER }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
