import type { StaticImageData } from "next/image";
import bridgeUnderside from "@/public/images/bridge-underside.webp";
import buildingUnderConstruction from "@/public/images/building-under-construction.webp";
import castConcreteCurve from "@/public/images/cast-concrete-curve.webp";
import columnFormwork from "@/public/images/column-formwork.webp";
import concreteBridgePier from "@/public/images/concrete-bridge-pier.webp";
import concreteCourtyard from "@/public/images/concrete-courtyard.webp";
import concreteDeckSite from "@/public/images/concrete-deck-site.webp";
import concreteFrameGrid from "@/public/images/concrete-frame-grid.webp";
import concretePiers from "@/public/images/concrete-piers-hero.webp";
import facadeScaffolding from "@/public/images/facade-scaffolding.webp";
import flyoverCurve from "@/public/images/flyover-curve.webp";
import institutionalBuilding from "@/public/images/institutional-building.webp";
import institutionalFacade from "@/public/images/institutional-facade.webp";
import processExecution from "@/public/images/process-execution.webp";
import processPlanning from "@/public/images/process-planning.webp";
import processPreparation from "@/public/images/process-preparation.webp";
import publicBuildingColonnade from "@/public/images/public-building-colonnade.webp";
import rebarDetail from "@/public/images/rebar-detail.webp";
import reinforcedColumns from "@/public/images/reinforced-columns.webp";
import structuralFrameCurved from "@/public/images/structural-frame-curved.webp";
import windowRenovation from "@/public/images/window-renovation.webp";

export type SiteImage = { src: StaticImageData; alt: string };

/**
 * Illustrative photography. None of these pictures shows a project completed
 * by the company, so alt text describes only what is visible.
 */
export const images = {
  bridgeUnderside: {
    src: bridgeUnderside,
    alt: "Underside of a curved concrete bridge with ribbed supports",
  },
  buildingUnderConstruction: {
    src: buildingUnderConstruction,
    alt: "Four-storey concrete building under construction with scaffolding",
  },
  castConcreteCurve: {
    src: castConcreteCurve,
    alt: "Sweeping curve of smooth cast concrete",
  },
  columnFormwork: {
    src: columnFormwork,
    alt: "Steel column formwork and reinforcement on a building site",
  },
  concreteBridgePier: {
    src: concreteBridgePier,
    alt: "Large concrete pier carrying a long river bridge",
  },
  concreteCourtyard: {
    src: concreteCourtyard,
    alt: "Courtyard of a modern public building in concrete and glass",
  },
  concreteDeckSite: {
    src: concreteDeckSite,
    alt: "Workers in safety gear on a concrete deck between new columns",
  },
  concreteFrameGrid: {
    src: concreteFrameGrid,
    alt: "Repeating grid of a multi-storey concrete building frame",
  },
  concretePiers: {
    src: concretePiers,
    alt: "Concrete piers and beams of an elevated structure seen from below",
  },
  facadeScaffolding: {
    src: facadeScaffolding,
    alt: "Building facades wrapped in scaffolding during renovation",
  },
  flyoverCurve: {
    src: flyoverCurve,
    alt: "Curved concrete flyovers on fluted columns",
  },
  institutionalBuilding: {
    src: institutionalBuilding,
    alt: "Stone-clad institutional building behind a wide lawn",
  },
  institutionalFacade: {
    src: institutionalFacade,
    alt: "Concrete institutional building with long bands of windows",
  },
  processExecution: {
    src: processExecution,
    alt: "Construction crew working on concrete slab and column formwork on site",
  },
  processPlanning: {
    src: processPlanning,
    alt: "Civil engineers reviewing structural blueprints and site plans",
  },
  processPreparation: {
    src: processPreparation,
    alt: "Foundation excavation, surveying station, and stacked reinforcement steel",
  },
  publicBuildingColonnade: {
    src: publicBuildingColonnade,
    alt: "Public building with a tall colonnade and landscaped grounds",
  },
  rebarDetail: {
    src: rebarDetail,
    alt: "Close view of tied steel reinforcement bars",
  },
  reinforcedColumns: {
    src: reinforcedColumns,
    alt: "Concrete columns with exposed reinforcement against the sky",
  },
  structuralFrameCurved: {
    src: structuralFrameCurved,
    alt: "Curved multi-storey concrete frame under construction",
  },
  windowRenovation: {
    src: windowRenovation,
    alt: "Scaffolding in front of newly fitted windows",
  },
} satisfies Record<string, SiteImage>;
