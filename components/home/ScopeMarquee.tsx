"use client";

import { motion } from "motion/react";

const items = [
  "Government Building Construction",
  "Structural Renovation",
  "Public Infrastructure",
  "Civil Engineering Works",
  "Roads & Drainage Systems",
  "Namakkal, Tamil Nadu",
];

function MarqueeTrack() {
  return (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((item) => (
        <span key={item} className="flex items-center gap-8 whitespace-nowrap">
          <span className="font-display text-sm font-medium tracking-[0.14em] text-ink/80 uppercase sm:text-base">
            {item}
          </span>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
        </span>
      ))}
    </div>
  );
}

/** Smooth infinite architectural ticker between the commitment band and services. */
export function ScopeMarquee() {
  return (
    <div
      aria-hidden="true"
      className="group relative overflow-hidden border-b border-ink/10 bg-mist/70 py-4 select-none"
    >
      <div className="flex w-max">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="flex group-hover:[animation-play-state:paused]"
        >
          <MarqueeTrack />
          <MarqueeTrack />
        </motion.div>
      </div>
    </div>
  );
}
