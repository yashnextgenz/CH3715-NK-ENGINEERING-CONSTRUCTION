"use client";

import { motion } from "motion/react";
import { ContactDetails } from "@/components/contact/ContactDetails";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { mapEmbedSrc, site } from "@/data/site";
import { MaskReveal } from "@/components/ui/MotionPrimitives";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ContactSection({
  eyebrow = "07 / Start a Project",
  title = "Tell Us About Your Project.",
  text = "Send the form, or reach us directly by phone, WhatsApp or email.",
}: {
  eyebrow?: string;
  title?: string;
  text?: string;
}) {
  return (
    <section
      id="enquiry"
      data-nav-section="/contact"
      className="relative overflow-x-clip border-t border-ink/10 bg-mist/40 pt-[clamp(4rem,7vw,7rem)]"
    >
      {/* Subtle architectural blueprint grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgb(24 24 27 / 0.04) 1px, transparent 1px), linear-gradient(90deg, rgb(24 24 27 / 0.04) 1px, transparent 1px)",
          backgroundSize: "4rem 4rem",
        }}
      />

      <div className="shell relative z-10 grid gap-x-10 gap-y-14 pb-[clamp(4rem,7vw,6rem)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <MaskReveal>
            <p className="eyebrow mb-3 flex items-center gap-2.5 text-accent">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-accent" />
              {eyebrow}
            </p>
          </MaskReveal>
          <MaskReveal delay={0.08}>
            <h2 className="h-section text-ink">{title}</h2>
          </MaskReveal>
          <MaskReveal delay={0.14}>
            <p className="lead mt-5 mb-10 max-w-md text-slate">{text}</p>
          </MaskReveal>
          <ContactDetails />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="card self-start border border-ink/12 p-6 sm:p-10 lg:col-span-6 lg:col-start-7"
        >
          <EnquiryForm />
        </motion.div>
      </div>

      {/* Full-width satellite map */}
      <div className="relative z-10 h-64 w-full border-t border-ink/12 bg-petrol sm:h-72 lg:h-80">
        <iframe
          title={`Satellite map showing ${site.address.street}, ${site.address.city}`}
          src={mapEmbedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0"
        />
      </div>
    </section>
  );
}
