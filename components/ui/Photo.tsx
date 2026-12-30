import Image from "next/image";
import type { SiteImage } from "@/data/images";
import { cn } from "@/lib/utils";

/** A still photograph filling its box. Size the box with className. */
export function Photo({
  image,
  sizes,
  className,
  imageClassName,
}: {
  image: SiteImage;
  sizes: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-none bg-slate/20", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        className={cn("object-cover", imageClassName)}
      />
    </div>
  );
}
