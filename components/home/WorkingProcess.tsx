"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { processSteps } from "@/data/company";
import { images } from "@/data/images";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";

const stepImages = [
  images.processPlanning,
  images.processPreparation,
  images.processExecution,
  images.publicBuildingColonnade,
];

export function WorkingProcess() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section
      id="process"
      data-nav-section="/#about"
      className="flex flex-col justify-center section-y bg-mist/60 lg:min-h-svh"
    >
      <div className="shell">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="03 / Process"
            title="From Planning to Completion."
            text="Construction succeeds when every phase prepares the ground for the next."
          />
          <p className="font-display text-xs font-semibold tracking-[0.16em] text-slate uppercase">
            0{(open ?? 0) + 1} / 0{processSteps.length} Phase Focus
          </p>
        </div>

        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map(({ title, tags, text, points }, index) => {
            const photo = stepImages[index % stepImages.length];
            const isOpen = open === index;
            return (
              <motion.li
                key={title}
                data-nav-dark
                onClick={() => setOpen(isOpen ? null : index)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative isolate flex h-[30rem] cursor-pointer flex-col justify-end overflow-hidden rounded-none bg-ink p-4 text-white shadow-xl shadow-ink/15"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw"
                  className="-z-20 object-cover"
                />
                {/* Soft blur under the text, fading out into the clear photo. It is a
                    tiny copy scaled up: a live blur here is slow while scrolling. */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 -z-10",
                    isOpen
                      ? "[mask-image:linear-gradient(to_top,black_55%,transparent_80%)]"
                      : "[mask-image:linear-gradient(to_top,black_28%,transparent_55%)]",
                  )}
                >
                  <Image src={photo.src} alt="" fill sizes="32px" className="object-cover" />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-gradient-to-t from-petrol via-petrol/55 via-40% to-transparent to-70%"
                />
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 -z-10 bg-gradient-to-t from-petrol/80 via-petrol/65 via-65% to-transparent to-90% transition-opacity duration-500",
                    isOpen ? "opacity-100" : "opacity-0",
                  )}
                />

                <div aria-hidden="true" className="mb-3 flex justify-center gap-1.5">
                  {processSteps.map((step, dot) => (
                    <span
                      key={step.title}
                      className={cn(
                        "size-1.5 rounded-full",
                        dot === index ? "bg-white" : "bg-white/40",
                      )}
                    />
                  ))}
                </div>

                <h3 className="h-item">
                  {title}
                </h3>
                <p className="mt-2 flex divide-x divide-white/25 text-xs text-white/75">
                  {tags.map((tag) => (
                    <span key={tag} className="px-2.5 first:pl-0 last:pr-0">
                      {tag}
                    </span>
                  ))}
                </p>

                <div
                  id={`phase-${index}`}
                  className={cn(
                    "grid transition-all duration-500 ease-out-soft",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="pt-3 text-[max(0.8125rem,12px)] leading-relaxed text-white/90">{text}</p>
                    <ul className="mt-3 list-disc space-y-1 border-t border-white/20 pt-3 pl-4 text-xs text-white/75 marker:text-sage">
                      {points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="grid min-h-[44px] place-items-center bg-white/20 px-4 font-display text-sm font-semibold"
                  >
                    0{index + 1}
                  </span>
                  {/* The click bubbles to the card, which does the toggling. */}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`phase-${index}`}
                    className="min-h-[44px] flex-1 cursor-pointer bg-white px-4 py-2.5 text-sm font-semibold text-ink"
                  >
                    {isOpen ? "Show less" : "View details"}
                  </button>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
