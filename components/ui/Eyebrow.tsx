import { cn } from "@/lib/utils";

/** The short line and small capitals above a heading. */
export function Eyebrow({
  children,
  dark = false,
  className,
}: {
  children: string;
  /** On a dark background. */
  dark?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "eyebrow mb-3 flex items-center gap-2.5",
        dark ? "text-sage" : "text-accent",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("inline-block h-px w-6", dark ? "bg-sage" : "bg-accent")}
      />
      {children}
    </p>
  );
}
