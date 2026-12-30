import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getCategory, projects } from "@/data/projects";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.title} | NK Engineering Construction`,
    description: project.description,
    path: `/projects/${slug}`,
    noIndex: project.isSample,
  });
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const category = getCategory(project.category);

  return (
    <>
      <PageHero label={category.label} title={project.title} image={project.image} />
      <section className="section-y">
        <div className="shell grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <Reveal as="dl" className="space-y-6 lg:col-span-4">
            {[
              ["Category", category.label],
              ["Location", project.location],
              ...(project.isSample ? [["Status", "Sample content"]] : []),
            ].map(([term, detail]) => (
              <div key={term} className="border-t border-ink/15 pt-4">
                <dt className="text-sm text-slate">{term}</dt>
                <dd className="mt-1 font-heading text-lg font-medium text-ink">
                  {detail}
                </dd>
              </div>
            ))}
          </Reveal>
          <Reveal className="lg:col-span-7 lg:col-start-6">
            <h2 className="h-section text-ink">About this project</h2>
            <p className="lead mt-6 text-slate">{project.description}</p>
            <div className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <ButtonLink
                href={`/contact?service=${category.service}#enquiry`}
                variant="ink"
              >
                Discuss a Similar Project
              </ButtonLink>
              <Link
                href="/projects"
                className="group inline-flex min-h-11 items-center gap-2 font-heading font-medium text-ink"
              >
                <ArrowLeft aria-hidden="true" className="size-4.5" />
                <span className="link-line">All projects</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
