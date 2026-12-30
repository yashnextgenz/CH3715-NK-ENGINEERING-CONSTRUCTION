"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { images } from "@/data/images";
import { questions } from "@/data/questions";
import { whatsappHref } from "@/data/site";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { MaskReveal } from "@/components/ui/MotionPrimitives";

export function Questions({ eyebrow = "06 / FAQ" }: { eyebrow?: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const activeCount = openIndex !== null ? openIndex + 1 : 1;

  return (
    <section
      data-nav-dark
      className="on-dark section-y relative isolate overflow-hidden bg-petrol text-white"
    >
      {/* Full-bleed architectural background photograph */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <Image
          src={images.institutionalFacade.src}
          alt=""
          fill
          quality={55}
          sizes="100vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-petrol/95 via-petrol/85 to-petrol/75" />
        <div className="absolute inset-0 bg-gradient-to-b from-petrol/70 via-transparent to-petrol/85" />
      </div>

      <div className="shell grid gap-x-12 gap-y-12 lg:grid-cols-12">
        {/* Left: Sticky editorial header & live progress */}
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <MaskReveal>
            <p className="eyebrow mb-3 flex items-center gap-2.5 text-sage">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-sage" />
              {eyebrow}
            </p>
          </MaskReveal>
          <MaskReveal delay={0.08}>
            <h2 className="h-section text-white">
              Got a question about your project?
            </h2>
          </MaskReveal>
          <MaskReveal delay={0.14}>
            <p className="lead mt-4 max-w-md text-white/75">
              Clear answers on our scope, government tenders, and how to begin.
            </p>
          </MaskReveal>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <ButtonLink href={whatsappHref()}>WhatsApp Us</ButtonLink>
            <div className="flex items-center gap-3">
              <span className="font-display text-xs font-semibold tracking-[0.18em] text-sage tabular-nums">
                0{activeCount} / 0{questions.length}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-16 overflow-hidden bg-white/20"
              >
                <motion.span
                  className="block h-full origin-left bg-signal"
                  animate={{ scaleX: activeCount / questions.length }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </div>
          </div>
        </div>

        {/* Right: Frosted glassmorphic accordion */}
        <div className="divide-y divide-white/12 self-start border border-white/15 bg-white/[0.04] backdrop-blur-md lg:col-span-7">
          {questions.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;
            return (
              <motion.div
                key={question}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  "relative transition-colors duration-300",
                  isOpen ? "bg-white/[0.07]" : "hover:bg-white/[0.03]",
                )}
              >
                {isOpen && (
                  <motion.span
                    layoutId="faq-active-bar"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-y-0 left-0 w-0.5 bg-signal"
                  />
                )}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className={cn(
                    "flex min-h-16 w-full items-center justify-between gap-4 py-5 pr-6 text-left transition-all duration-300",
                    isOpen ? "pl-6" : "pl-5 hover:pl-6",
                  )}
                >
                  <span className="flex items-baseline gap-4">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "font-display text-xs font-semibold tracking-widest transition-colors",
                        isOpen ? "text-signal" : "text-white/45",
                      )}
                    >
                      0{index + 1}
                    </span>
                    <span className="font-display text-base font-semibold text-white sm:text-lg">
                      {question}
                    </span>
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "shrink-0 transition-colors",
                      isOpen ? "text-signal" : "text-sage/75",
                    )}
                  >
                    <Plus aria-hidden="true" className="size-5" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pr-8 pb-6 pl-14 text-sm leading-relaxed text-white/80 sm:text-base">
                        {answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
