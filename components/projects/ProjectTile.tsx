import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategory, type Project } from "@/data/projects";
import { cn } from "@/lib/utils";

export function ProjectTile({
  project,
  className,
  sizes,
}: {
  project: Project;
  className?: string;
  sizes: string;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      data-nav-dark
      className={cn(
        "group on-dark relative isolate flex flex-col justify-end overflow-hidden rounded-none border border-ink/10 bg-petrol text-white shadow-soft",
        className,
      )}
    >
      <Image
        src={project.image.src}
        alt={project.image.alt}
        fill
        sizes={sizes}
        className="-z-10 object-cover"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-petrol/95 via-petrol/55 to-petrol/10"
      />
      {project.isSample && (
        <span className="absolute top-5 left-5 bg-white/90 px-3 py-1 text-xs font-medium text-petrol backdrop-blur-sm">
          Sample
        </span>
      )}
      <span className="flex items-end justify-between gap-5 p-6 sm:p-7">
        <span className="max-w-md">
          <span className="eyebrow block text-sage">
            {getCategory(project.category).label}
          </span>
          <span className="h-item mt-2 block text-white">
            {project.title}
          </span>
          <span className="mt-1 block text-sm text-white/75">{project.location}</span>
          <span className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-white/85">
            {project.description}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center border border-white/30 bg-white/10 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-white group-hover:bg-white group-hover:text-petrol"
        >
          <ArrowUpRight className="size-5" />
        </span>
      </span>
    </Link>
  );
}
