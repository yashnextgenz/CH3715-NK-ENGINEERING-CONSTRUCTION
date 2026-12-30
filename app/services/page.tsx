import { CTASection } from "@/components/home/CTASection";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { images } from "@/data/images";
import { services } from "@/data/services";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Construction Services in Namakkal | NK Engineering Construction",
  description:
    "Government building construction, building renovation, infrastructure development and civil engineering works in Namakkal, Tamil Nadu.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("Services", "/services")} />
      <PageHero
        label="Services"
        title="Construction Solutions Built Around Your Requirements."
        text="Four areas of work, carried out with the same attention to quality, safety and timely completion."
        image={images.concreteDeckSite}
      />

      <nav aria-label="Services on this page" className="border-b border-ink/15 bg-paper">
        <ul className="shell grid sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ slug, title }) => (
            <li
              key={slug}
              className="border-ink/15 not-last:border-b sm:nth-[n+3]:border-b-0 lg:border-b-0 lg:not-first:border-l lg:not-first:pl-6"
            >
              <a
                href={`#${slug}`}
                className="group flex min-h-16 items-center gap-4 py-4 pr-4 font-heading font-medium text-ink lg:min-h-24"
              >
                <span className="link-line pb-0.5">{title}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {services.map((service, index) => {
        const flipped = index % 2 === 1;
        return (
          <section
            key={service.slug}
            id={service.slug}
            aria-labelledby={`${service.slug}-title`}
            className={cn("section-y scroll-mt-16", flipped && "bg-mist")}
          >
            <div className="shell grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
              <div
                className={cn(
                  "lg:col-span-6 lg:row-start-1",
                  flipped ? "lg:col-start-7" : "lg:col-start-1",
                )}
              >
                <Reveal>
                  <div>
                    <Photo
                      image={service.image}
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      className="aspect-[4/3]"
                    />
                  </div>
                </Reveal>
              </div>

              <Reveal
                className={cn(
                  "lg:col-span-5 lg:row-start-1",
                  flipped ? "lg:col-start-1" : "lg:col-start-8",
                )}
              >
                <Eyebrow>Service</Eyebrow>
                <h2
                  id={`${service.slug}-title`}
                  className="h-section text-ink"
                >
                  {service.title}
                </h2>
                <div className="mt-6 space-y-4 text-[1.0625rem] leading-relaxed text-slate">
                  {service.description.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <div className="mt-8">
                  <h3 className="font-heading font-medium text-ink">
                    Key capabilities
                  </h3>
                  <ul className="mt-3 border-b border-ink/15">
                    {service.capabilities.map((capability) => (
                      <li key={capability} className="border-t border-ink/15 py-3">
                        {capability}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-8 rounded-none bg-white p-6 shadow-soft">
                  <h3 className="font-heading font-medium text-ink">
                    Helpful to include in your enquiry
                  </h3>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-slate marker:text-signal">
                    {service.enquiry.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-9">
                  <ButtonLink
                    href={`/contact?service=${service.slug}#enquiry`}
                    variant="ink"
                  >
                    Enquire About This Service
                  </ButtonLink>
                </div>
              </Reveal>
            </div>
          </section>
        );
      })}

      <CTASection
        title="Not sure which service fits?"
        text="Describe the work in your own words. We will discuss the requirement with you and work out the next step."
      />
    </>
  );
}
