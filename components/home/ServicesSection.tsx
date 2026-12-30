"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { services } from "@/data/services";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ServicesSection({
  eyebrow = "01 / Capabilities",
}: {
  eyebrow?: string;
}) {
  const trackRef = useRef<HTMLElement>(null);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(services.length - 1, Math.floor(value * services.length));
    if (next === scrollIndex) return;
    setScrollIndex(next);
    setPicked(null); // Scrolling takes over again from a clicked card.
  });

  const active = picked ?? scrollIndex;

  return (
    <section
      ref={trackRef}
      id="services"
      data-nav-section="/#services"
      className="relative py-16 lg:min-h-[380svh] lg:py-0"
    >
      <div className="lg:sticky lg:top-0 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pt-20 lg:pb-6">
        <div className="shell">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow={eyebrow}
              title="Engineered for Precision. Built to Endure."
              text="Four core disciplines across government buildings, structural renovation, and public infrastructure."
            />
            <Link
              href="/contact"
              className="group inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 border border-ink/15 bg-white px-5 py-2.5 font-display text-sm font-medium text-ink transition-all duration-300 hover:border-ink hover:bg-ink hover:text-white"
            >
              Discuss Your Project
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>

          {/* Interactive 4-panel architectural gallery: expands on scroll and click */}
          <div
            className="mt-8 flex flex-col gap-4 lg:h-[min(30rem,54svh)] lg:flex-row"
          >
            {services.map((service, index) => {
              const isActive = active === index;
              return (
                <motion.div
                  key={service.slug}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.6, delay: index * 0.06, ease: EASE }}
                  onFocus={(event) => {
                    // Keyboard only: a mouse click also focuses the link.
                    if (event.target.matches(":focus-visible")) setPicked(index);
                  }}
                  data-nav-dark
                  className={cn(
                    "relative flex min-h-[19rem] overflow-hidden rounded-none bg-petrol transition-[flex] duration-700 ease-out-soft lg:min-h-0",
                    isActive ? "lg:flex-[2]" : "lg:flex-1",
                  )}
                >
                  <Link
                    href={`/contact?service=${service.slug}#enquiry`}
                    onClick={(event) => {
                      // Side by side, the first click opens a card and the next
                      // one (or the arrow) follows the link. Stacked cards on
                      // small screens are already open.
                      if (
                        isActive ||
                        event.detail === 0 ||
                        (event.target as Element).closest("[data-go]") ||
                        !window.matchMedia("(min-width: 64rem)").matches
                      )
                        return;
                      event.preventDefault();
                      setPicked(index);
                    }}
                    className="relative flex w-full flex-col justify-end p-6 text-white sm:p-7"
                  >
                    <Image
                      src={service.image.src}
                      alt={service.image.alt}
                      fill
                      sizes="(min-width: 1024px) 40vw, 95vw"
                      className={cn(
                        "object-cover transition-transform duration-700 ease-out-soft",
                        isActive ? "scale-105" : "scale-100 brightness-90",
                      )}
                    />
                    <div
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-0 transition-opacity duration-500",
                        isActive
                          ? "bg-gradient-to-t from-petrol/90 via-petrol/35 to-petrol/10"
                          : "bg-gradient-to-t from-petrol/90 via-petrol/50 to-petrol/25",
                      )}
                    />

                    <div className="relative z-10 flex items-end justify-between gap-4">
                      <div className="max-w-md">
                        <h3 className="h-item text-white">
                          {service.title}
                        </h3>
                        <p
                          className={cn(
                            "mt-2.5 text-sm leading-relaxed text-white/85 transition-all duration-500",
                            isActive
                              ? "opacity-100 lg:max-h-32"
                              : "lg:max-h-0 lg:overflow-hidden lg:opacity-0",
                          )}
                        >
                          {service.summary}
                        </p>
                      </div>
                      <span
                        data-go
                        aria-hidden="true"
                        className={cn(
                          "grid size-10 shrink-0 place-items-center border transition-all duration-300",
                          isActive
                            ? "border-white bg-white text-petrol"
                            : "border-white/30 bg-white/10 text-white",
                        )}
                      >
                        <ArrowUpRight className="size-4.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
