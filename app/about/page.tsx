import { CTASection } from "@/components/home/CTASection";
import { PageHero } from "@/components/layout/PageHero";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { coreValues, reasons } from "@/data/company";
import { images } from "@/data/images";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About Us | NK Engineering Construction, Namakkal",
  description:
    "NK Engineering Construction is a civil engineering and construction company in Namakkal, Tamil Nadu, specializing in government projects.",
  path: "/about",
});

const statements = [
  {
    title: "Our Mission",
    text: "To deliver reliable construction and civil engineering solutions through quality workmanship, responsible execution, and professional commitment.",
  },
  {
    title: "Our Vision",
    text: "To contribute to strong, sustainable, and long-lasting infrastructure through dependable engineering and construction practices.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("About", "/about")} />
      <PageHero
        label="About us"
        title="Building Trust Through Engineering."
        text="A civil engineering and construction company in Namakkal, focused on government projects and the infrastructure communities rely on."
        image={images.institutionalFacade}
      />

      <section className="section-y">
        <div className="shell grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5 lg:self-center">
            <Eyebrow>Who We Are</Eyebrow>
            <h2 className="h-section text-ink">
              Construction for buildings that serve the public.
            </h2>
            <p className="lead mt-7 text-ink">
              NK Engineering Construction is a professional civil engineering
              and construction company specializing in government projects.
            </p>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-slate">
              Our work covers government building construction, building
              renovation, infrastructure development and civil engineering
              works. We are committed to high-quality construction through
              professional workmanship, quality materials, safety standards and
              timely project completion.
            </p>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-slate">
              We aim to build strong, reliable and long-lasting infrastructure
              while maintaining the highest standards of quality and customer
              satisfaction.
            </p>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-slate">
              Government work serves people who never see the site: the staff
              and visitors of a public building, and everyone who relies on the
              infrastructure around it. That is why we give attention to the
              parts that are hidden once a building is finished, such as
              foundations, reinforcement and concrete, as well as to what
              remains visible.
            </p>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-slate">
              If you have a requirement in mind, whether a new building, the
              renovation of an old one or a civil engineering work, we are glad
              to discuss what it involves.
            </p>
          </Reveal>
          <Reveal className="lg:col-span-6 lg:col-start-7">
            <div>
              <Photo
                image={images.concreteCourtyard}
                sizes="(min-width: 1024px) 86vw, 140vw"
                className="aspect-[4/3] lg:aspect-[5/4]"
                imageClassName="object-[60%_50%]"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-mist text-ink">
        <div className="shell grid lg:grid-cols-2">
          {statements.map(({ title, text }, index) => (
            <Reveal
              key={title}
              className={
                index === 0
                  ? "border-b border-ink/15 py-16 lg:border-r lg:border-b-0 lg:py-20 lg:pr-16"
                  : "py-16 lg:py-20 lg:pl-16"
              }
            >
              <h2 className="label text-slate">{title}</h2>
              <p className="mt-6 font-heading text-[1.375rem] leading-[1.35] font-normal tracking-[-0.015em]">
                {text}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-y">
        <div className="shell">
          <SectionHeading
            eyebrow="Our Values"
            title="What we hold ourselves to."
          />
          <Reveal as="dl" variant="stagger" className="mt-12 border-b border-ink/15 lg:mt-16">
            {coreValues.map(({ title, text }) => (
              <div
                key={title}
                className="grid gap-x-10 gap-y-2 border-t border-ink/15 py-6 lg:grid-cols-12 lg:items-baseline lg:py-6"
              >
                <dt className="h-item text-ink lg:col-span-7">
                  {title}
                </dt>
                <dd className="text-[1.0625rem] leading-relaxed text-slate lg:col-span-5">
                  {text}
                </dd>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section-y pt-0">
        <div className="shell grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div>
              <Photo
                image={images.rebarDetail}
                sizes="(min-width: 1024px) 75vw, 95vw"
                className="aspect-[4/3] lg:aspect-[4/3]"
              />
            </div>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7 lg:self-center">
            <Reveal>
              <Eyebrow>How We Work</Eyebrow>
              <h2 className="h-section text-ink">
                Careful work, from the first requirement to the last finish.
              </h2>
            </Reveal>
            <Reveal
              as="ul" variant="stagger"
              className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2"
            >
              {reasons.map(({ title, text }) => (
                <li key={title} className="border-t border-ink/20 pt-5">
                  <h3 className="h-item text-ink">
                    {title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-slate">{text}</p>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
