"use client";

import { useSyncExternalStore } from "react";

const queries = ["(prefers-reduced-motion: reduce)", "(max-width: 767px)"];

function subscribe(onChange: () => void) {
  const lists = queries.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () =>
    lists.forEach((list) => list.removeEventListener("change", onChange));
}

function read() {
  if (window.matchMedia(queries[0]).matches) return 0;
  return window.matchMedia(queries[1]).matches ? 0.45 : 1;
}

/** Scroll motion multiplier: 1 on desktop, gentler on phones, 0 if reduced. */
export function useMotionStrength() {
  return useSyncExternalStore(subscribe, read, () => 1);
}
