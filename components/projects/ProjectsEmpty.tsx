import { images } from "@/data/images";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";

/** Shown while there are no real projects to publish. */
export function ProjectsEmpty() {
  return (
    <div className="grid lg:grid-cols-12">
      <Reveal className="lg:col-span-8 lg:col-start-1 lg:row-start-1">
        <div>
          <Photo
            image={images.structuralFrameCurved}
            sizes="(min-width: 1024px) 62vw, 90vw"
            className="aspect-[4/3] lg:aspect-[16/9]"
          />
        </div>
      </Reveal>
      <Reveal
        className="relative -mt-10 rounded-none shadow-soft ml-5 self-end bg-white p-7 text-ink sm:ml-16 sm:p-10 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mb-14 lg:ml-0 lg:p-12"
      >
        <h3 className="h-item">Our project portfolio is being updated.</h3>
        <p className="mt-4 leading-relaxed text-ink/80">
          Please contact us to learn more about our work.
        </p>
        <div className="mt-8">
          <ButtonLink href="/contact" variant="ink">Discuss Your Project</ButtonLink>
        </div>
      </Reveal>
    </div>
  );
}
