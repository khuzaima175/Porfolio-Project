"use client";

import React from "react";

export function GrainOverlay() {
  return (
    <div
      className="hidden md:block pointer-events-none fixed inset-0 z-[9990] opacity-[0.025] select-none"
      style={{
        backgroundImage: "url('/noise.svg')",
        backgroundRepeat: "repeat",
        backgroundSize: "180px 180px",
      }}
      aria-hidden="true"
    />
  );
}
