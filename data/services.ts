import { images, type SiteImage } from "./images";

export type ServiceSlug =
  | "government-building-construction"
  | "building-renovation"
  | "infrastructure-development"
  | "civil-engineering-works";

export type Service = {
  slug: ServiceSlug;
  title: string;
  summary: string;
  description: string[];
  /** Confirm with the company before adding anything more specific. */
  capabilities: string[];
  /** What helps us answer an enquiry. */
  enquiry: string[];
  image: SiteImage;
  detailImage: SiteImage;
};

export const services: Service[] = [
  {
    slug: "government-building-construction",
    title: "Government Building Construction",
    summary:
      "Construction of government buildings and institutional infrastructure, with an emphasis on quality workmanship, dependable materials and reliable execution.",
    description: [
      "Government and institutional buildings serve the public every day, often for decades. We approach their construction with that responsibility in mind, from the first stage of work to the last.",
      "Each assignment is carried out around its stated requirements, with quality materials, professional workmanship and attention to safety on site.",
      "Public buildings are used by many people, so the everyday points matter as much as the structure: sound foundations, a dependable frame, well-made openings and finishes that stand up to regular use.",
    ],
    capabilities: [
      "Government buildings",
      "Institutional infrastructure",
      "Work planned around stated requirements",
      "Quality-focused site execution",
    ],
    enquiry: ["Department or institution and the location", "Tender or work reference, if there is one", "Drawings, estimate or scope of work", "Expected start date"],
    image: images.institutionalBuilding,
    detailImage: images.publicBuildingColonnade,
  },
  {
    slug: "building-renovation",
    title: "Building Renovation",
    summary:
      "Renovation and improvement of existing buildings, focused on how well they function, how long they last and the overall quality of the infrastructure.",
    description: [
      "An existing building can often serve much longer with the right improvements. Our renovation works look at how the building is used today and what it needs in order to keep performing.",
      "The aim is practical: a building that functions better, lasts longer and is easier to rely on.",
      "Renovation often happens around people who still need the building. Understanding what must stay in use, what has to change and in what order is part of planning the work.",
    ],
    capabilities: [
      "Renovation of existing buildings",
      "Improvements to everyday function",
      "Works that support durability",
      "Careful finishing and completion",
    ],
    enquiry: ["Age and present use of the building", "Photographs of the areas concerned", "What is not working today", "Whether the building stays in use during work"],
    image: images.facadeScaffolding,
    detailImage: images.windowRenovation,
  },
  {
    slug: "infrastructure-development",
    title: "Infrastructure Development",
    summary:
      "Construction and development works that support reliable, practical and long-lasting infrastructure for everyday public use.",
    description: [
      "Infrastructure has to work under daily use, in every season. We focus on construction and development works that are practical to use and built to last.",
      "Sound preparation, dependable materials and coordinated execution guide the work at every stage.",
      "Ground conditions, drainage, access and the way people will actually use the finished work all shape how it should be built, so they are considered from the start.",
    ],
    capabilities: [
      "Infrastructure construction works",
      "Development works for public use",
      "Planning and site preparation",
      "Emphasis on long service life",
    ],
    enquiry: ["Location and length or area of the work", "Who will use it", "Drawings or scope, if available", "Expected start date"],
    image: images.flyoverCurve,
    detailImage: images.concreteBridgePier,
  },
  {
    slug: "civil-engineering-works",
    title: "Civil Engineering Works",
    summary:
      "Civil engineering solutions with close attention to structural requirements, the quality of materials and professional execution on site.",
    description: [
      "Civil engineering is the part of a project that everything else depends on. We carry it out with close attention to structural requirements and the quality of the materials used.",
      "Clear coordination on site keeps the work consistent from preparation through to completion.",
      "Much of this work ends up below ground or inside the finished structure. That is why it deserves care while it can still be seen and corrected.",
    ],
    capabilities: [
      "General civil engineering works",
      "Attention to structural requirements",
      "Use of quality materials",
      "Professional execution on site",
    ],
    enquiry: ["Location and type of structure or work", "Structural drawings, if prepared", "Stage the project has reached", "Expected start date"],
    image: images.columnFormwork,
    detailImage: images.rebarDetail,
  },
];

export const serviceSlugs = services.map((service) => service.slug);
