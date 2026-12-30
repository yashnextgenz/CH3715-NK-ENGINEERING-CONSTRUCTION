import { Doodle } from "./Doodle";
import { MaskReveal } from "./MotionPrimitives";

export function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="relative max-w-xl">
      {eyebrow ? (
        <MaskReveal>
          <p className="eyebrow mb-3 flex items-center gap-2.5 text-accent">
            <span aria-hidden="true" className="inline-block h-px w-6 bg-accent" />
            {eyebrow}
          </p>
        </MaskReveal>
      ) : (
        <Doodle shape="burst" className="absolute -top-6 -left-3 size-7 lg:-left-5 text-accent" />
      )}
      <MaskReveal delay={0.08}>
        <h2 className="h-section text-ink">{title}</h2>
      </MaskReveal>
      {text && (
        <MaskReveal delay={0.16}>
          <p className="lead mt-4 text-slate">{text}</p>
        </MaskReveal>
      )}
    </div>
  );
}
