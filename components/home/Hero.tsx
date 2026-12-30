"use client";

import { ArrowRight } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { buildStages } from "@/data/buildStages";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { useMotionStrength } from "@/components/ui/useMotionStrength";
import { BuildCanvas } from "./BuildCanvas";

function stageAt(progress: number) {
  return buildStages.findLastIndex((stage) => progress >= stage.from);
}

/** Pinned 3D scene: scrolling takes a building from drawing to completion. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useMotionStrength() === 0;
  const [stage, setStage] = useState(0);
  const { scrollYProgress: progress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(progress, "change", (value) =>
    setStage(Math.max(0, stageAt(value))),
  );
  const active = still ? 0 : stage;

  return (
    <section
      ref={ref}
      data-hero-track
      data-nav-dark
      className="hero-track on-dark relative bg-petrol text-white"
    >
      <div className="hero-sky sticky top-0 isolate h-svh min-h-[38rem] overflow-hidden sideways:min-h-80">
        <BuildCanvas progress={progress} still={still} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-petrol via-petrol/70 via-35% to-transparent to-58% sideways:bg-linear-to-r sideways:from-petrol/90 sideways:via-petrol/60 sideways:via-45% sideways:to-80% lg:bg-linear-to-r lg:from-petrol/90 lg:via-petrol/55 lg:via-32% lg:to-60%"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-petrol/75 to-transparent"
        />

        <div className="shell pointer-events-none relative flex h-full flex-col justify-end pt-24 pb-24 sideways:pt-20 sideways:pb-6 lg:pb-8">
          <div className="grid flex-1 items-end lg:items-center">
            <div
              inert={active !== 0}
              className={cn(
                "col-start-1 row-start-1 transition duration-500 ease-out-soft",
                active !== 0 && "-translate-y-8 opacity-0",
              )}
            >
              <p className="label text-sage">
                Civil Engineering & Construction
              </p>
              <h1 className="h-hero enter-fade mt-4 max-w-[13ch] sideways:mt-3 sideways:max-w-[24ch] sideways:text-[1.875rem] lg:mt-[min(1.5rem,2.2svh)] lg:text-[length:clamp(2.25rem,min(1rem+2.3vw,7svh),3.75rem)]">
                Building Strong Foundations. Creating Lasting Infrastructure.
              </h1>
              <div>
                <p className="mt-5 max-w-md leading-relaxed text-white/85 max-lg:[@media(max-height:46rem)]:hidden lg:mt-[min(1.75rem,2.8svh)] lg:max-w-lg lg:[@media(min-height:50rem)]:text-lg">
                  Delivering dependable civil engineering, government building
                  construction, renovation, and infrastructure development with
                  a commitment to quality and precision.
                </p>
                <div className="pointer-events-auto mt-6 flex w-fit sideways:mt-5 flex-wrap gap-3 lg:mt-[min(2.25rem,3.4svh)]">
                  <ButtonLink href="/services">Explore Our Services</ButtonLink>
                  <ButtonLink
                    href="/contact"
                    variant="outline"
                    className="max-sm:hidden"
                  >
                    Discuss Your Project
                  </ButtonLink>
                </div>
              </div>
            </div>

            {!still &&
              buildStages.map(({ name, title, text, service }, index) =>
                title && service ? (
                  <div
                    key={name}
                    inert={active !== index}
                    className={cn(
                      "col-start-1 row-start-1 max-w-lg transition duration-500 ease-out-soft",
                      active !== index && "opacity-0",
                      active < index && "translate-y-8",
                      active > index && "-translate-y-8",
                    )}
                  >
                    <p className="label text-sage">{name}</p>
                    <p className="h-section mt-4 text-balance sideways:mt-3">{title}</p>
                    <p className="lead mt-4 max-w-md text-white/85 sideways:mt-3 lg:mt-6">
                      {text}
                    </p>
                    <Link
                      href={`/services#${service.slug}`}
                      className="group pointer-events-auto mt-4 inline-flex min-h-11 sideways:mt-2 items-center gap-3 font-heading font-medium lg:mt-6"
                    >
                      <span className="link-line pb-1">{service.label}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4.5 text-signal transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                ) : null,
              )}
          </div>

        </div>
      </div>
    </section>
  );
}
