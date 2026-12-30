"use client";

import { useInView } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Animates content once as it scrolls into view. The motion itself is in
 * globals.css, so children can stay server components.
 * up: the block rises. stagger: each child rises in turn. pop: each child
 * grows into place.
 */
export function Reveal({
  as: Tag = "div",
  variant = "up",
  className,
  children,
}: {
  as?: "div" | "ul" | "ol" | "dl";
  variant?: "up" | "stagger" | "pop";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const shown = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return (
    <Tag
      ref={ref as never}
      data-reveal={variant}
      data-shown={shown || undefined}
      className={className}
    >
      {children}
    </Tag>
  );
}
