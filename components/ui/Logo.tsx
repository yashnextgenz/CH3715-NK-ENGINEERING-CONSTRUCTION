import { logoLetters, logoRoof } from "@/lib/logoPaths";
import { cn } from "@/lib/utils";

/** The company's NK roofline mark, redrawn as a vector from its business card. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 437" className={className} aria-hidden="true">
      <g fill="currentColor">
        {logoLetters.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="var(--color-signal)">
        {logoRoof.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <LogoMark className="h-10 w-auto shrink-0 lg:h-11" />
      <span className="font-heading leading-none">
        <span className="block text-[0.9375rem] leading-none font-semibold whitespace-nowrap lg:text-base lg:leading-none">
          NK Engineering
        </span>
        <span className="mt-1.5 block text-[0.9375rem] leading-none whitespace-nowrap opacity-75 lg:text-base lg:leading-none">
          Construction
        </span>
      </span>
    </span>
  );
}
