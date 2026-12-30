"use client";

import { startTransition, useState, ViewTransition } from "react";
import {
  projectCategories,
  type Project,
  type ProjectCategoryId,
} from "@/data/projects";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { ProjectTile } from "./ProjectTile";

type Filter = "all" | ProjectCategoryId;

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  ...projectCategories,
];

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = projects.filter(
    (project) => filter === "all" || project.category === filter,
  );
  return (
    <div>
      <div
        role="group"
        aria-label="Filter projects by category"
        className="flex flex-wrap gap-2"
      >
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => startTransition(() => setFilter(id))}
            className={cn(
              "min-h-[44px] border px-5 font-heading text-[0.9375rem] font-medium transition-colors duration-300",
              filter === id
                ? "border-ink bg-ink text-white"
                : "border-ink/25 text-ink hover:border-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? "project" : "projects"} shown
      </p>

      {visible.length > 0 ? (
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:gap-4">
          {visible.map((project) => (
            <ViewTransition key={project.slug}>
              <li>
                <ProjectTile
                  project={project}
                  sizes="(min-width: 640px) 48vw, 95vw"
                  className="aspect-[4/5] sm:aspect-[5/4]"
                />
              </li>
            </ViewTransition>
          ))}
        </ul>
      ) : (
        <div className="mt-10 border-y border-ink/15 py-16">
          <p className="h-item max-w-xl font-heading text-ink">
            No projects are published in this category yet.
          </p>
          <p className="mt-3 text-slate">
            Contact us to learn more about this type of work.
          </p>
          <div className="mt-8">
            <ButtonLink href="/contact" variant="ink">
              Contact Us
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
