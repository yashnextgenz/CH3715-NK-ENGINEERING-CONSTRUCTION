"use client";

import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { useMotionStrength } from "@/components/ui/useMotionStrength";
import { commitments } from "@/data/company";
import { images, type SiteImage } from "@/data/images";
import { cn } from "@/lib/utils";

const STATEMENT = "Built for decades of public use, not just handover day.";

/** Scroll positions, 0 to 1 through the pinned section. */
const GROWN = 0.3;
const FIRST = 0.36;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Photographs scattered on the wall. Faint ones sit further back. */
const wall: { image: SiteImage; place: string; drift: number; faint?: boolean }[] = [
  { image: images.rebarDetail, place: "left-[4%] top-[17%] w-[24%] aspect-[4/5] lg:left-[9%] lg:top-[20%] lg:w-[11%]", drift: -90 },
  { image: images.castConcreteCurve, place: "right-[6%] top-[13%] w-[34%] aspect-[4/3] lg:right-[24%] lg:top-[15%] lg:w-[8%]", drift: -40, faint: true },
  { image: images.concreteCourtyard, place: "right-[4%] bottom-[9%] w-[30%] aspect-[3/4] lg:right-[6%] lg:top-[26%] lg:bottom-auto lg:w-[15%]", drift: -150 },
  { image: images.buildingUnderConstruction, place: "left-[8%] bottom-[7%] w-[36%] aspect-[4/3] lg:left-[15%] lg:bottom-[9%] lg:w-[14%]", drift: -190 },
  { image: images.concreteFrameGrid, place: "hidden lg:block left-[2%] top-[56%] w-[7%] aspect-[4/5]", drift: -50, faint: true },
  { image: images.bridgeUnderside, place: "hidden lg:block right-[23%] bottom-[5%] w-[9%] aspect-square", drift: -110 },
  { image: images.reinforcedColumns, place: "hidden lg:block right-[3%] bottom-[8%] w-[8%] aspect-[4/5]", drift: -60, faint: true },
  { image: images.institutionalFacade, place: "hidden lg:block left-[27%] top-[14%] w-[7%] aspect-square", drift: -70, faint: true },
];

function WallPhoto({
  progress,
  image,
  place,
  drift,
  faint,
}: (typeof wall)[number] & { progress: MotionValue<number> }) {
  const y = useTransform(progress, [0, GROWN], [0, drift]);
  return (
    <motion.div style={{ y }} className={cn("absolute overflow-hidden", place, faint && "opacity-35")}>
      <Image
        src={image.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 16vw, 36vw"
        className="object-cover"
      />
    </motion.div>
  );
}

function AboutPill() {
  return (
    <div className="flex items-center gap-3 bg-petrol/85 py-2.5 pr-3 pl-5 text-sm text-white shadow-soft backdrop-blur-sm">
      <span className="hidden text-white/75 sm:inline">Our commitments</span>
      <Link href="/about" className="group tap inline-flex items-center gap-2 font-medium">
        <span className="link-line pb-0.5">About our practice</span>
        <span className="grid size-7 place-items-center bg-sage text-petrol">
          <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  );
}

/** With reduced motion: the same content, all visible, nothing pinned. */
function StillCommitments() {
  return (
    <section data-nav-dark aria-label="Our commitments" className="on-dark relative isolate bg-petrol text-white">
      <Image src={images.concretePiers.src} alt="" fill sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-petrol/90 to-[#3b2a14]/85" />
      <div className="shell py-20 lg:py-28">
        <h2 className="h-page max-w-2xl">{STATEMENT}</h2>
        <dl className="mt-12 grid gap-x-10 gap-y-8 border-t border-white/25 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {commitments.map(({ title, text }) => (
            <div key={title}>
              <dt className="h-item">{title}</dt>
              <dd className="mt-3 leading-relaxed text-white/85">{text}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-12 w-fit">
          <AboutPill />
        </div>
      </div>
    </section>
  );
}

function PinnedCommitments() {
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress: progress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  // How far the middle photograph has opened, 0 to 1.
  const open = useTransform(progress, (p) => smooth(clamp(p / GROWN)));
  // Which commitment is in place. Each one rests before the next slides in.
  const at = useTransform(progress, (p) => {
    const steps = clamp((p - FIRST) / (1 - FIRST)) * commitments.length;
    const index = Math.min(commitments.length - 1, Math.floor(steps));
    if (index === commitments.length - 1) return index;
    return index + smooth(clamp((steps - index - 0.6) / 0.4));
  });
  // Lines and headings arrive once the photograph fills the screen.
  const shown = useTransform(progress, [GROWN - 0.03, FIRST + 0.02], [0, 1]);

  return (
    <section
      ref={track}
      aria-label="Our commitments"
      className="on-dark relative h-[440svh] bg-paper"
    >
      <div className="sr-only">
        <h2>{STATEMENT}</h2>
        <dl>
          {commitments.map(({ title, text }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>

      <motion.div
        className="pinned sticky top-0 h-svh min-h-[34rem] sideways:min-h-80 overflow-hidden"
        style={{ "--open": open, "--at": at, "--shown": shown } as unknown as CSSProperties}
      >
        <div aria-hidden="true">
          {wall.map((item) => (
            <WallPhoto key={item.place} progress={progress} {...item} />
          ))}

          <div data-nav-dark className="pinned-photo absolute inset-0">
            <Image
              src={images.concretePiers.src}
              alt=""
              fill
              sizes="100vw"
              placeholder="blur"
              className="pinned-zoom object-cover"
            />
            <div className="pinned-shade absolute inset-0 bg-linear-to-br from-petrol to-[#3b2a14]" />
          </div>

          <p className="pinned-statement absolute inset-0 m-auto h-fit w-[64%] text-center font-display text-[clamp(1.4rem,0.9rem+1.5vw,2.5rem)] leading-[1.15] font-medium tracking-tight text-balance text-white lg:w-[27%]">
            {STATEMENT}
          </p>

          <div className="pinned-details absolute inset-0 text-white">
            <ol className="pinned-row absolute bottom-[calc(100%-var(--split)+1.75rem)] flex sideways:bottom-[calc(100%-var(--split)+1rem)]">
              {commitments.map(({ title }, index) => (
                <li
                  key={title}
                  style={{ "--i": index } as CSSProperties}
                  className="pinned-title shrink-0 font-display text-[clamp(1.65rem,0.9rem+2.2vw,3.5rem)] leading-none font-medium tracking-[-0.03em] whitespace-nowrap"
                >
                  {title}
                </li>
              ))}
            </ol>

            <span className="pinned-rule absolute top-[var(--split)] left-0 h-px w-full bg-white/30" />
            <span className="absolute top-0 right-[7%] h-full w-px bg-white/20" />

            <div className="absolute top-[calc(var(--split)+1.1rem)] left-[var(--lead)] h-4 overflow-hidden font-display text-sm leading-4 tabular-nums lg:left-[2.5%]">
              <div className="pinned-count">
                {commitments.map(({ title }, index) => (
                  <span key={title} className="block h-4">
                    0{index + 1}
                  </span>
                ))}
              </div>
            </div>
            <p className="eyebrow absolute top-[calc(var(--split)+1.25rem)] right-[calc(7%+1rem)] text-white/90">
              Commitments
            </p>

            <div className="absolute top-[calc(var(--split)+4rem)] left-[var(--lead)] w-[min(74vw,25rem)] sideways:top-[calc(var(--split)+2.5rem)] sideways:w-[min(80vw,34rem)] lg:left-[calc(var(--lead)+var(--step))]">
              {commitments.map(({ title, text }, index) => (
                <p
                  key={title}
                  style={{ "--i": index } as CSSProperties}
                  className="pinned-text absolute inset-x-0 top-0 text-[1.0625rem] leading-relaxed text-white sideways:text-base sideways:leading-normal"
                >
                  {text}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-[var(--lead)] w-max sideways:bottom-4 lg:left-1/2 lg:-translate-x-1/2">
          <AboutPill />
        </div>
      </motion.div>
    </section>
  );
}

/** A photograph opens to fill the screen, then the commitments slide past. */
export function CommitmentBand() {
  return useMotionStrength() === 0 ? <StillCommitments /> : <PinnedCommitments />;
}
