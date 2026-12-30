import { cn } from "@/lib/utils";

const shapes = {
  /** Three short strokes beside a heading. */
  burst: { box: "0 0 34 34", paths: ["M5 17 2 5", "M15 14 20 2", "M22 22 32 16"], width: 3 },
  /** A loose marker underline. */
  underline: { box: "0 0 220 18", paths: ["M4 11C58 4 140 3 216 8", "M34 15c44-4 92-5 138-2"], width: 3 },
  /** A wandering line that links two things. */
  thread: { box: "0 0 240 90", paths: ["M4 74C50 90 82 52 112 40s52 6 38 20-34-6-6-30 58-12 92-24"], width: 1.5 },
};

/** Hand-drawn accent. It draws itself once its Reveal parent is shown. */
export function Doodle({
  shape,
  className,
}: {
  shape: keyof typeof shapes;
  className?: string;
}) {
  const { box, paths, width } = shapes[shape];
  return (
    <svg
      aria-hidden="true"
      viewBox={box}
      fill="none"
      className={cn("doodle pointer-events-none", className)}
    >
      {paths.map((d) => (
        <path key={d} d={d} pathLength={1} stroke="currentColor" strokeWidth={width} strokeLinecap="round" />
      ))}
    </svg>
  );
}
