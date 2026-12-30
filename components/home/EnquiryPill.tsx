"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { services } from "@/data/services";

/** Pick a type of work and go straight to the enquiry form. */
export function EnquiryPill() {
  const router = useRouter();
  return (
    <form
      action="/contact"
      onSubmit={(event) => {
        event.preventDefault();
        const service = new FormData(event.currentTarget).get("service");
        router.push(`/contact?service=${service}#enquiry`);
      }}
      className="flex max-w-md items-center gap-2 border border-ink/10 bg-white p-2 pl-6 shadow-soft transition-colors duration-300 focus-within:border-accent/40 hover:border-ink/20"
    >
      <label className="min-w-0 flex-1">
        <span className="block text-xs text-slate">Type of work</span>
        <select name="service" className="w-full truncate bg-transparent font-medium text-ink">
          {services.map(({ slug, title }) => (
            <option key={slug} value={slug}>
              {title}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" aria-label="Enquire about this work" className="grid size-12 shrink-0 place-items-center bg-ink text-white transition-colors hover:bg-accent">
        <ArrowRight aria-hidden="true" className="size-5" />
      </button>
    </form>
  );
}
