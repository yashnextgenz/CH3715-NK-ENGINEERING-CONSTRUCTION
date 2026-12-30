"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { reasons } from "@/data/company";
import { images } from "@/data/images";
import { cn } from "@/lib/utils";
import { MaskReveal } from "@/components/ui/MotionPrimitives";

const EASE = [0.22, 1, 0.36, 1] as const;

const standardPhotos = [
  images.concreteDeckSite,
  images.castConcreteCurve,
  images.bridgeUnderside,
  images.rebarDetail,
];

export function Expectations() {
  const [active, setActive] = useState(0);
  const currentPhoto = standardPhotos[active] ?? standardPhotos[0];

  return (
    <section className="section-y relative isolate overflow-hidden bg-paper text-ink">
      {/* Full-bleed light architectural background photograph */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.68, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="absolute inset-0"
          >
            <Image
              src={currentPhoto.src}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-paper/82 via-paper/55 to-paper/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-paper/45 via-transparent to-paper/55" />
      </div>

      <div className="shell grid items-start gap-x-12 gap-y-12 lg:grid-cols-12">
        {/* Left: Sticky light editorial header & live progress */}
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <MaskReveal>
            <p className="eyebrow mb-3 flex items-center gap-2.5 text-accent">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-accent" />
              05 / Standards
            </p>
          </MaskReveal>
          <MaskReveal delay={0.08}>
            <h2 className="h-section text-ink">
              What you can expect from us.
            </h2>
          </MaskReveal>
          <MaskReveal delay={0.14}>
            <p className="lead mt-4 max-w-md text-slate">
              A structure is judged over decades of daily use, not on handover
              day. These are the habits we bring to every site.
            </p>
          </MaskReveal>

          <div className="mt-8 flex items-center gap-3">
            <span className="font-display text-xs font-semibold tracking-[0.18em] text-accent tabular-nums">
              0{active + 1} / 0{reasons.length}
            </span>
            <span
              aria-hidden="true"
              className="h-px w-16 overflow-hidden bg-ink/15"
            >
              <motion.span
                className="block h-full origin-left bg-accent"
                animate={{ scaleX: (active + 1) / reasons.length }}
                transition={{ duration: 0.35, ease: EASE }}
              />
            </span>
          </div>
        </div>

        {/* Right: Light frosted glassmorphic standards grid */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {reasons.map(({ title, text }, index) => {
            const isActive = active === index;
            return (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                className={cn(
                  "group relative cursor-pointer overflow-hidden border p-7 backdrop-blur-md transition-all duration-300",
                  isActive
                    ? "border-accent/45 bg-white/85 shadow-soft"
                    : "border-ink/12 bg-white/60",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="standard-active-line"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 top-0 h-0.5 bg-accent"
                  />
                )}
                <div className="flex items-center justify-between gap-4">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block h-0.5 transition-all duration-500 ease-out-soft",
                      isActive ? "w-14 bg-accent" : "w-6 bg-signal",
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "font-display text-xs font-semibold tracking-[0.18em] transition-colors",
                      isActive ? "text-accent" : "text-slate/60",
                    )}
                  >
                    0{index + 1}
                  </span>
                </div>
                <h3 className="h-item mt-6 text-ink">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate">{text}</p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
