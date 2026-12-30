import { CTASection } from "@/components/home/CTASection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { PageHero } from "@/components/layout/PageHero";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { ProjectsEmpty } from "@/components/projects/ProjectsEmpty";
import { images } from "@/data/images";
import { projects } from "@/data/projects";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects | NK Engineering Construction, Namakkal",
  description:
    "Government building, renovation, infrastructure and civil engineering projects by NK Engineering Construction in Namakkal, Tamil Nadu.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("Projects", "/projects")} />
      <PageHero
        label="Projects"
        title="Work Built for Public Use."
        text="Government buildings, renovation, infrastructure and civil engineering works."
        image={images.concreteBridgePier}
        imageClassName="object-[70%_50%]"
      />
      <section aria-labelledby="portfolio" className="section-y">
        <div className="shell">
          <h2 id="portfolio" className="sr-only">
            Project portfolio
          </h2>
          {projects.length > 0 ? (
            <ProjectGrid projects={projects} />
          ) : (
            <ProjectsEmpty />
          )}
        </div>
      </section>
      <ServicesSection eyebrow="Capabilities" />
      <CTASection
        title="Planning similar work?"
        text="Share your location, requirement and timeline, and we will discuss how the work can be carried out."
      />
    </>
  );
}
