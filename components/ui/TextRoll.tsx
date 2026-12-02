"use client";

import React from "react";

interface TextRollProps {
  children: string;
  className?: string;
}

export function TextRoll({ children, className = "" }: TextRollProps) {
  return (
    <span className={`relative inline-flex overflow-hidden leading-[1.15] ${className}`}>
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 inline-block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}
