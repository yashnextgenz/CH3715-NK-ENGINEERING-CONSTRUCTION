"use client";

import { motion } from "motion/react";
import { FaWhatsapp } from "react-icons/fa6";
import { whatsappHref } from "@/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { Doodle } from "@/components/ui/Doodle";
import { MaskReveal } from "@/components/ui/MotionPrimitives";

export function CTASection({
  title = "Have a Project in Mind?",
  text = "Let's work together to build reliable infrastructure and lasting value.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="section-y">
      <div className="shell">
        <div data-nav-dark className="on-dark relative overflow-hidden rounded-none bg-petrol px-7 py-16 text-center text-white lg:py-24">
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute top-1/2 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sage/15"
          />
          <motion.div
            aria-hidden="true"
            animate={{ rotate: -360 }}
            transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute top-1/2 left-1/2 size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-sage/10"
          />
          <Doodle shape="thread" className="absolute -bottom-2 -left-4 w-64 text-sage/20" />
          <Doodle shape="thread" className="absolute -top-2 -right-4 w-64 rotate-180 text-sage/20" />
          <div className="relative z-10">
            <MaskReveal>
              <p className="eyebrow mb-3 text-sage">Ready When You Are</p>
            </MaskReveal>
            <MaskReveal delay={0.08}>
              <h2 className="h-section">{title}</h2>
            </MaskReveal>
            <MaskReveal delay={0.14}>
              <p className="lead mx-auto mt-4 max-w-xl text-sage/90">{text}</p>
            </MaskReveal>
            <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/contact#enquiry">Discuss Your Project</ButtonLink>
              <ButtonLink
                href={whatsappHref()}
                variant="outline"
                icon={<FaWhatsapp aria-hidden="true" className="size-5" />}
              >
                WhatsApp Us
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
