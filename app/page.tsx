import { AboutPreview } from "@/components/home/AboutPreview";
import { CommitmentBand } from "@/components/home/CommitmentBand";
import { ContactSection } from "@/components/home/ContactSection";
import { Expectations } from "@/components/home/Expectations";
import { Hero } from "@/components/home/Hero";
import { ProjectShowcase } from "@/components/home/ProjectShowcase";
import { Questions } from "@/components/home/Questions";
import { ScopeMarquee } from "@/components/home/ScopeMarquee";
import { ServicesSection } from "@/components/home/ServicesSection";
import { WorkingProcess } from "@/components/home/WorkingProcess";
import { JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/data/site";
import { businessJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title:
    "NK Engineering Construction | Civil Engineering & Government Construction in Namakkal",
  description: site.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={[businessJsonLd, websiteJsonLd]} />
      <Hero />
      <CommitmentBand />
      <ScopeMarquee />
      <ServicesSection />
      <AboutPreview />
      <WorkingProcess />
      <ProjectShowcase />
      <Expectations />
      <Questions />
      <ContactSection />
    </>
  );
}
