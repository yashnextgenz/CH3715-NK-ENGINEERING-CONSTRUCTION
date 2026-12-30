import Image from "next/image";
import type { ReactNode } from "react";
import type { SiteImage } from "@/data/images";
import { cn } from "@/lib/utils";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Dark opening section for inner pages, matching the home and contact heroes. */
export function PageHero({
  label,
  title,
  text,
  image,
  imageClassName,
  children,
}: {
  label: string;
  title: string;
  text?: string;
  image?: SiteImage;
  imageClassName?: string;
  children?: ReactNode;
}) {
  return (
    <section
      data-nav-dark
      className="on-dark relative isolate overflow-hidden bg-petrol pt-32 pb-16 text-white lg:pt-40 lg:pb-24"
    >
      {image && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src={image.src}
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            className={cn("object-cover opacity-70", imageClassName)}
          />
          <div className="absolute inset-0 bg-linear-to-r from-petrol/95 via-petrol/75 to-petrol/30" />
          <div className="absolute inset-0 bg-linear-to-b from-petrol/75 via-transparent to-petrol/80" />
        </div>
      )}
      <div className="shell enter">
        <Eyebrow dark className="mb-4">
          {label}
        </Eyebrow>
        <h1 className="h-page max-w-[18ch] text-white">{title}</h1>
        {(text || children) && (
          <div>
            {text && <p className="lead mt-5 max-w-xl text-white/80">{text}</p>}
            {children && <div className="mt-8">{children}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
