import type { ServiceSlug } from "./services";

/** Scroll positions run 0–1 through the pinned hero. */
export type BuildStage = {
  name: string;
  /** Caption appears from here. */
  from: number;
  title?: string;
  text?: string;
  service?: { slug: ServiceSlug; label: string };
};

export const buildStages: BuildStage[] = [
  { name: "Drawing", from: 0 },
  {
    name: "Foundation",
    from: 0.08,
    title: "It starts below the ground.",
    text: "Excavation, footings and plinth come first. Everything above depends on them.",
    service: { slug: "civil-engineering-works", label: "Civil engineering works" },
  },
  {
    name: "Structure",
    from: 0.3,
    title: "The frame rises, floor by floor.",
    text: "Columns and slabs carry the building, each level resting on the one before.",
    service: {
      slug: "government-building-construction",
      label: "Government building construction",
    },
  },
  {
    name: "Finishing",
    from: 0.56,
    title: "Walls, windows and finishes.",
    text: "Careful finishing makes a building work well, whether it is new or being renewed.",
    service: { slug: "building-renovation", label: "Building renovation" },
  },
  {
    name: "Completion",
    from: 0.8,
    title: "Ready for everyday use.",
    text: "Roads, paving and surroundings connect the finished building to the people it serves.",
    service: {
      slug: "infrastructure-development",
      label: "Infrastructure development",
    },
  },
];
