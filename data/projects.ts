import { images, type SiteImage } from "./images";
import type { ServiceSlug } from "./services";

export const projectCategories = [
  {
    id: "government-buildings",
    label: "Government Buildings",
    service: "government-building-construction",
  },
  { id: "renovation", label: "Renovation", service: "building-renovation" },
  {
    id: "infrastructure",
    label: "Infrastructure",
    service: "infrastructure-development",
  },
  {
    id: "civil-engineering",
    label: "Civil Engineering",
    service: "civil-engineering-works",
  },
] as const satisfies readonly {
  id: string;
  label: string;
  service: ServiceSlug;
}[];

export type ProjectCategoryId = (typeof projectCategories)[number]["id"];

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategoryId;
  location: string;
  description: string;
  image: SiteImage;
  /** Demo content. Shown with a "Sample" label, and hidden in production. */
  isSample?: boolean;
};

/**
 * HOW TO ADD A REAL PROJECT
 * 1. Put the photo in public/images and register it in data/images.ts.
 * 2. Add an entry below without `isSample`.
 * The home page, project list, detail page and sitemap then update by
 * themselves. Delete the sample entries once real ones are in place.
 */
const allProjects: Project[] = [
  {
    slug: "sample-government-building",
    title: "Government Building Project",
    category: "government-buildings",
    location: "Project location",
    description:
      "Sample entry. Replace this text with the scope of work, the client requirement and what was completed.",
    image: images.publicBuildingColonnade,
    isSample: true,
  },
  {
    slug: "sample-renovation",
    title: "Building Renovation Project",
    category: "renovation",
    location: "Project location",
    description:
      "Sample entry. Replace this text with the condition of the building and the improvements carried out.",
    image: images.windowRenovation,
    isSample: true,
  },
  {
    slug: "sample-infrastructure",
    title: "Infrastructure Development Project",
    category: "infrastructure",
    location: "Project location",
    description:
      "Sample entry. Replace this text with the type of infrastructure and the works involved.",
    image: images.concreteBridgePier,
    isSample: true,
  },
  {
    slug: "sample-civil-works",
    title: "Civil Engineering Project",
    category: "civil-engineering",
    location: "Project location",
    description:
      "Sample entry. Replace this text with the civil engineering works carried out on site.",
    image: images.structuralFrameCurved,
    isSample: true,
  },
];

const override = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PROJECTS;
const showSamples = override
  ? override === "true"
  : process.env.NODE_ENV === "development";

export const projects = allProjects.filter(
  (project) => showSamples || !project.isSample,
);

export function getCategory(id: ProjectCategoryId) {
  return projectCategories.find((category) => category.id === id)!;
}

/** The kinds of work shown on the home page until real projects are added. */
export const workTypes: {
  slug: string;
  label: string;
  title: [string, string];
  text: string;
  service: ServiceSlug;
  image: SiteImage;
}[] = [
  {
    slug: "government-buildings",
    label: "Public service",
    title: ["Government", "Buildings"],
    text: "Buildings the public uses every day, with sound foundations, a dependable frame and finishes that stand up to regular use.",
    service: "government-building-construction",
    image: images.concreteCourtyard,
  },
  {
    slug: "renovation",
    label: "Existing buildings",
    title: ["Building", "Renovation"],
    text: "Improvements that help an existing building function better, last longer and stay easy to rely on.",
    service: "building-renovation",
    image: images.windowRenovation,
  },
  {
    slug: "infrastructure",
    label: "Everyday use",
    title: ["Infrastructure", "Development"],
    text: "Construction and development works that are practical to use and built to work in every season.",
    service: "infrastructure-development",
    image: images.concreteBridgePier,
  },
  {
    slug: "civil-engineering",
    label: "Structural work",
    title: ["Civil", "Engineering"],
    text: "Close attention to structural requirements, the quality of materials and execution on site.",
    service: "civil-engineering-works",
    image: images.structuralFrameCurved,
  },
  {
    slug: "frames",
    label: "Columns and slabs",
    title: ["Structural", "Frames"],
    text: "Columns and slabs that carry the building, each level resting on the one before.",
    service: "government-building-construction",
    image: images.concreteFrameGrid,
  },
  {
    slug: "reinforcement",
    label: "Below the surface",
    title: ["Steel &", "Concrete"],
    text: "Much of this work is hidden once a building is finished. It deserves care while it can still be seen.",
    service: "civil-engineering-works",
    image: images.reinforcedColumns,
  },
];
