import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden">
      <div className="shell pt-32 pb-24">
        <Eyebrow>Error 404</Eyebrow>
        <h1 className="h-hero mt-5 max-w-[14ch]">This page was never built.</h1>
        <p className="lead mt-6 max-w-lg text-slate">
          The address may be mistyped, or the page may have moved.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" variant="ink">
            Back to Home
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline" className="text-ink">
            Contact Us
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
