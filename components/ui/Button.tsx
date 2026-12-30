import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  signal: "bg-sage text-petrol hover:bg-white",
  ink: "bg-ink text-white hover:bg-accent",
  outline: "border border-current/35 hover:border-current hover:bg-white/10",
};

type Variant = keyof typeof variants;

export function buttonClass(variant: Variant = "signal", className?: string) {
  return cn(
    "inline-flex min-h-[max(3rem,44px)] items-center justify-center gap-2.5 px-6 py-3 font-heading text-[0.9375rem] font-medium transition-all duration-300 active:scale-[0.98]",
    variants[variant],
    className,
  );
}

export function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (href.startsWith("/"))
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  const newTab = href.startsWith("http")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
  return (
    <a href={href} className={className} {...newTab}>
      {children}
    </a>
  );
}

export function ButtonLink({
  href,
  variant,
  className,
  icon,
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SmartLink href={href} className={buttonClass(variant, className)}>
      {children}
      {icon}
    </SmartLink>
  );
}
