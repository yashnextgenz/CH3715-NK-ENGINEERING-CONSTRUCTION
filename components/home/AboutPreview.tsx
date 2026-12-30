"use client";

import Link from "next/link";
import { Doodle } from "@/components/ui/Doodle";
import { CountUp, MaskReveal } from "@/components/ui/MotionPrimitives";
import { processSteps } from "@/data/company";
import { About3DCanvas } from "./About3DCanvas";
import { EnquiryPill } from "./EnquiryPill";

export function AboutPreview() {
  return (
    <section id="about" data-nav-dark data-nav-section="/#about" className="relative isolate overflow-clip bg-petrol text-white lg:flex lg:min-h-svh lg:items-center">
      <About3DCanvas />
      {/* Darkens the scene behind the text only. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-3/5 bg-linear-to-l from-petrol/95 via-petrol/75 to-transparent lg:block"
      />
      <div className="shell pointer-events-none relative py-14 lg:py-24">
        <div className="pointer-events-auto relative max-w-xl lg:ml-auto lg:w-[42%]">
          <MaskReveal>
            <p className="eyebrow mb-3 flex items-center gap-2.5 text-sage">
              <span aria-hidden="true" className="inline-block h-px w-6 bg-sage" />
              02 / Who We Are
            </p>
          </MaskReveal>
          <MaskReveal delay={0.08}>
            <h2 className="h-section text-white">Engineering Excellence. Built on Trust.</h2>
          </MaskReveal>
          <MaskReveal delay={0.14}>
            <p className="lead mt-5 text-white/90">
              Dependable civil engineering and government construction—executed with disciplined workmanship, certified materials, and strict timelines.
            </p>
          </MaskReveal>
          <MaskReveal delay={0.2}>
            <p className="mt-4 leading-relaxed text-white/75">
              Based on Thiruchengodu Road in Namakkal, we specialize in public buildings, structural renovations, and civic infrastructure designed to serve communities for decades.
            </p>
          </MaskReveal>
          <dl className="mt-7 grid grid-cols-3 gap-4 border-y border-white/20 py-5">
            <div className="flex flex-col justify-between">
              <dt className="text-xs uppercase tracking-wider text-white/70">Core Divisions</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-white">
                <CountUp to={4} />
              </dd>
            </div>
            <div className="flex flex-col justify-between">
              <dt className="text-xs uppercase tracking-wider text-white/70">Project Phases</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-white">
                <CountUp to={processSteps.length} />
              </dd>
            </div>
            <div className="flex flex-col justify-between">
              <dt className="text-xs uppercase tracking-wider text-white/70">Quality Focus</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-sage">
                <CountUp to={100} suffix="%" />
              </dd>
            </div>
          </dl>
          <div className="mt-7">
            <EnquiryPill />
          </div>
          <p className="mt-6">
            <Link href="/about" className="link-line tap pb-0.5 font-medium text-sage">
              Discover Our Company
            </Link>
          </p>
          <Doodle shape="thread" className="absolute -right-10 -bottom-12 w-40 text-sage/35" />
        </div>
      </div>
    </section>
  );
}
