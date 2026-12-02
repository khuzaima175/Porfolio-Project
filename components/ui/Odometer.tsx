"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { EASE_ENTER } from "@/lib/motion/tokens";

interface OdometerProps {
  value: string | number;
  className?: string;
  duration?: number;
  delay?: number;
  triggerOnView?: boolean;
}

function DigitColumn({
  digit,
  delay = 0,
  duration = 0.7,
  active,
}: {
  digit: number;
  delay: number;
  duration: number;
  active: boolean;
}) {
  const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const targetY = active ? `-${digit * 10}%` : "0%";

  return (
    <span className="inline-block relative h-[1.15em] overflow-hidden tabular-nums leading-none">
      <motion.span
        initial={{ y: targetY }}
        animate={{ y: targetY }}
        transition={{
          duration,
          delay,
          ease: EASE_ENTER,
        }}
        className="flex flex-col text-center"
      >
        {numbers.map((num) => (
          <span
            key={num}
            className="h-[1.15em] flex items-center justify-center leading-none"
          >
            {num}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function Odometer({
  value,
  className = "",
  duration = 0.7,
  delay = 0,
  triggerOnView = true,
}: OdometerProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: "some" });
  const [hasTriggered, setHasTriggered] = useState(!triggerOnView);

  useEffect(() => {
    if (!triggerOnView) {
      setHasTriggered(true);
      return;
    }
    if (inView) {
      setHasTriggered(true);
      return;
    }
    // Safety fallback so digits never remain stuck at 0 under rapid scroll or nested containers
    const timer = setTimeout(() => {
      setHasTriggered(true);
    }, 900);
    return () => clearTimeout(timer);
  }, [inView, triggerOnView]);

  const stringValue = String(value);
  const characters = stringValue.split("");
  const isActive = triggerOnView ? hasTriggered : true;

  let digitIndex = 0;

  return (
    <span
      ref={containerRef}
      className={`inline-flex items-baseline tabular-nums leading-none ${className}`}
      aria-label={stringValue}
    >
      <span className="inline-flex items-baseline" aria-hidden="true">
        {characters.map((char, index) => {
          const parsedInt = parseInt(char, 10);
          const isDigit = !isNaN(parsedInt);

          if (isDigit) {
            const currentDelay = delay + digitIndex * 0.035;
            digitIndex++;
            return (
              <DigitColumn
                key={`digit-${index}`}
                digit={parsedInt}
                delay={currentDelay}
                duration={duration}
                active={isActive}
              />
            );
          }

          return (
            <span key={`char-${index}`} className="inline-block">
              {char === " " ? "\u00A0" : char}
            </span>
          );
        })}
      </span>
    </span>
  );
}
