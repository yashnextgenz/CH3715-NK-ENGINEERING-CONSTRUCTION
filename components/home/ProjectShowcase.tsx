"use client";

import { useInView } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { useMotionStrength } from "@/components/ui/useMotionStrength";
import { getCategory, projects, workTypes } from "@/data/projects";
import { cn } from "@/lib/utils";

/** Matches --slide-time in globals.css, with a little room to finish. */
const SLIDE_MS = 680;

const published = projects.filter((project) => !project.isSample);

/** Real projects once there are any. Until then, the kinds of work. */
const slides =
  published.length > 0
    ? published.map((project) => ({
        slug: project.slug,
        label: `${getCategory(project.category).label}, ${project.location}`,
        lines: [project.title],
        text: project.description,
        image: project.image,
        href: `/projects/${project.slug}`,
        action: "View Project",
      }))
    : workTypes.map((work) => ({
        slug: work.slug,
        label: work.label,
        lines: work.title,
        text: work.text,
        image: work.image,
        href: `/contact?service=${work.service}#enquiry`,
        action: "Enquire About This Service",
      }));

type Move = {
  /** Slide numbers. The first fills the section, the rest wait as cards. */
  order: number[];
  /** Slides that stay full underneath while the new one grows over them. */
  covered: number[];
  /** Slides that must change place at once instead of gliding there. */
  jumps: number[];
  moving: boolean;
};

/** Waiting cards load a small copy. The photograph is wider than its card. */
const CARD_SIZES = "(min-width: 64rem) 30vw, 18rem";
/** Shown and next slides fill the section, which on phones is taller than wide. */
const FULL_SIZES = "(min-width: 64rem) 100vw, 120vw";

const twoDigits = (n: number) => String(n).padStart(2, "0");

function buildOrder(target: number, total: number) {
  return Array.from({ length: total }, (_, i) => (target + i) % total);
}

/** Full-screen showcase that rotates through the slides on a timer. Hovering or focusing it pauses the rotation. */
export function ProjectShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const still = useMotionStrength() === 0;
  // Keeps the timer from running while the section is scrolled out of view.
  const inView = useInView(sectionRef, { amount: 0.3 });
  const [paused, setPaused] = useState(false);
  const [{ order, covered, jumps, moving }, setMove] = useState<Move>({
    order: slides.map((_, index) => index),
    covered: [],
    jumps: [],
    moving: false,
  });
  const active = order[0] ?? 0;
  const slide = slides[active] ?? slides[0];
  const several = slides.length > 1;
  // Paused while a visitor points at or focuses the section, or it is off screen.
  const timerPaused = paused || !inView;

  useEffect(() => {
    if (!moving) return;
    const timer = setTimeout(
      () => setMove((move) => ({ ...move, moving: false })),
      SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [moving, active]);

  /**
   * Moves on to the next slide. Called when the timer bar below finishes
   * filling (its animation duration is the slide interval, set in globals.css).
   */
  function advance() {
    setMove((move) => {
      const current = move.order[0];
      if (current === undefined) return move;
      const target = (current + 1) % slides.length;
      const next = buildOrder(target, slides.length);
      // Still full from a move that has not finished, if the timer landed mid-glide.
      const stillFull = move.moving ? move.covered : [];
      return {
        order: next,
        covered: [...stillFull, current].filter((index) => index !== target),
        // A card that wraps from the end of the row to the front must not
        // travel across the section to get there.
        jumps: next.filter((index, place) => place > move.order.indexOf(index)),
        moving: true,
      };
    });
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="work-title"
      // Mouse and keyboard only: a tap would otherwise leave it paused for good.
      onPointerEnter={(event) => event.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      id="projects"
      data-nav-dark
      data-nav-clear
      data-nav-section="/#projects"
      className="relative bg-petrol text-white"
    >
      <div className="work-slider relative isolate flex h-svh min-h-[max(100svh,46rem)] flex-col overflow-clip bg-petrol lg:min-h-[max(100svh,40rem)]">
        {/* Photographs. The timer grows each waiting card to fill the section. */}
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {slides.map(({ slug, image, label, lines }, index) => {
            const place = order.indexOf(index);
            const under = moving && covered.includes(index);
            const full = place === 0 || under;
            // A covered photograph drops into its card only once it is hidden,
            // and does so without a transition.
            const jump = !under && (jumps.includes(index) || covered.includes(index));
            return (
              <div
                key={slug}
                className="work-slide"
                data-full={full || undefined}
                data-under={under || undefined}
                data-jump={jump || undefined}
                style={{ "--slot": Math.max(0, place - 1) } as CSSProperties}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes={full || index <= active + 1 ? FULL_SIZES : CARD_SIZES}
                  placeholder="blur"
                  className="object-cover"
                />
                <div
                  className={cn(
                    "absolute inset-0 bg-linear-to-r from-petrol/85 via-petrol/45 to-petrol/15 transition-opacity duration-500",
                    !full && "opacity-0",
                  )}
                />
                <div
                  className={cn(
                    "absolute inset-0 bg-linear-to-b from-petrol/60 via-transparent via-40% to-petrol/75 transition-opacity duration-500",
                    !full && "opacity-0",
                  )}
                />
                <div
                  className={cn(
                    "pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-petrol/90 via-petrol/25 to-transparent p-3 text-left transition-opacity duration-300 lg:p-5",
                    full && "opacity-0",
                  )}
                >
                  <span className="mb-2 h-0.5 w-5 bg-sage" />
                  <span className="text-xs text-white/85">{label}</span>
                  <span className="mt-1 font-display text-[0.8rem] leading-tight font-semibold uppercase lg:text-[clamp(0.85rem,1.25vw,1.3rem)]">
                    {lines.join(" ")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="shell pointer-events-none relative z-10 flex items-start justify-between gap-6 pt-24 lg:pt-28">
          <div className="max-w-md">
            <p className="eyebrow mb-3 flex items-center gap-2.5 text-sage">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-sage" />
              04 / Our Work
            </p>
            <h2
              id="work-title"
              className="font-display text-xl leading-snug font-medium text-white lg:text-2xl"
            >
              Creating Infrastructure That Matters.
            </h2>
          </div>
          <div className="pointer-events-auto hidden shrink-0 sm:block">
            <ButtonLink href="/contact" variant="outline">
              Discuss Your Project
            </ButtonLink>
          </div>
        </div>

        <div
          aria-live="polite"
          className="shell pointer-events-none relative z-10 mt-auto pt-10 pb-[calc(var(--card-bottom)+var(--card-h)+2rem)] lg:pb-[var(--card-bottom)]"
        >
          <div key={slide.slug} className="lg:w-[46%]">
            <div className="flex items-center justify-between gap-4">
              <div className="work-line overflow-hidden">
                <p className="flex items-center gap-3 text-white/90">
                  <span aria-hidden="true" className="h-0.5 w-7 bg-sage" />
                  {slide.label}
                </p>
              </div>
              <Link
                href="/projects"
                className="link-line tap pointer-events-auto shrink-0 text-sm font-medium text-sage"
              >
                View all projects
              </Link>
            </div>
            <h3 className="mt-3 font-display text-[clamp(2rem,0.9rem+2.9vw,4rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance uppercase">
              {slide.lines.map((line, index) => (
                <span
                  key={line}
                  className="work-line block overflow-hidden"
                  style={{ "--line": index + 1 } as CSSProperties}
                >
                  <span className="block">{line} </span>
                </span>
              ))}
            </h3>
            <div
              className="work-line overflow-hidden"
              style={{ "--line": 3 } as CSSProperties}
            >
              <p className="mt-4 max-w-md leading-relaxed text-white/90">
                {slide.text}
              </p>
            </div>
            <div
              className="work-line mt-6 overflow-hidden"
              style={{ "--line": 4 } as CSSProperties}
            >
              <div className="pointer-events-auto w-fit">
                <ButtonLink href={slide.href}>{slide.action}</ButtonLink>
              </div>
            </div>
          </div>
        </div>

        {/*
          Bottom auto-advance progress bar. Its fill is a CSS animation
          (.work-timer in globals.css, 6.5s by default); reaching the end
          calls advance(). Edit that duration to change the slide interval.
        */}
        <div className="pointer-events-none absolute inset-x-0 bottom-7 z-10">
          <div className="shell">
            {several && (
              <div className="flex items-center gap-4 lg:ml-[calc(48%-1.5rem)]">
                <div
                  aria-hidden="true"
                  className="h-0.5 flex-1 overflow-hidden bg-white/25"
                >
                  {!still && (
                    <div
                      key={active}
                      data-paused={timerPaused || undefined}
                      onAnimationEnd={advance}
                      className="work-timer h-full origin-left bg-sage"
                    />
                  )}
                </div>
                <p className="mr-16 font-display text-2xl font-semibold tabular-nums lg:mr-20 lg:text-3xl">
                  <span className="sr-only">Slide </span>
                  {twoDigits(active + 1)}
                  <span className="sr-only"> of {slides.length}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {published.length === 0 && (
          <p className="shell pointer-events-none absolute inset-x-0 bottom-1.5 z-10 text-xs text-white/75 lg:bottom-10">
            Photographs are illustrative, not completed projects.
          </p>
        )}
      </div>
    </section>
  );
}
