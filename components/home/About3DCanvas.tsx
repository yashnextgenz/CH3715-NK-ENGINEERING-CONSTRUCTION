"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useMotionStrength } from "@/components/ui/useMotionStrength";
import { images } from "@/data/images";
import { prefersLightPage } from "@/lib/device";
import { scrollRest } from "@/lib/scrollRest";
import { cn } from "@/lib/utils";
import type { About3DScene } from "./about3DScene";

/** Full width: above the text on small screens, behind it on large ones. */
const frame =
  "relative aspect-square w-full overflow-hidden sm:aspect-[3/2] lg:absolute lg:inset-0 lg:aspect-auto";

/** Loads the pavilion model shortly before it scrolls into view. */
export function About3DCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<About3DScene | null>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);
  const still = useMotionStrength() === 0;
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let visible = false;

    async function load() {
      try {
        if (prefersLightPage()) throw new Error("Saving data");
        const { createAbout3DScene } = await import("./about3DScene");
        // Setting up takes a moment, so do it while the visitor is reading.
        await scrollRest(4000);
        if (cancelled) return;
        const scene = await createAbout3DScene(canvas!, { still });
        if (cancelled) return scene.dispose();
        sceneRef.current = scene;
        scene.setActive(visible);
        await scene.ready;
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    }

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void load();
      },
      // About two screens early, so it is ready before anyone reaches it.
      { rootMargin: "200% 0px" },
    );
    // Rests while only a sliver shows, leaving the next section the graphics card.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sceneRef.current?.setActive(visible);
      },
      { rootMargin: "-15% 0px" },
    );
    near.observe(canvas);
    visibility.observe(canvas);

    return () => {
      cancelled = true;
      near.disconnect();
      visibility.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [still]);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!grab.current) return;
    const touch = event.pointerType === "touch";
    sceneRef.current?.drag(
      event.clientX - grab.current.x,
      touch ? 0 : event.clientY - grab.current.y,
    );
    grab.current = { x: event.clientX, y: event.clientY };
  }

  const release = () => {
    grab.current = null;
  };

  if (status === "failed")
    return (
      <div className={frame}>
        <Image
          src={images.buildingUnderConstruction.src}
          alt={images.buildingUnderConstruction.alt}
          fill
          sizes="100vw"
          className="object-cover opacity-50"
        />
      </div>
    );

  return (
    <div
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        grab.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      className={cn(frame, "cursor-grab touch-pan-y select-none active:cursor-grabbing")}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="3D concept model of a cantilevered pavilion on still water at dusk, changing between gold outlines and solid concrete"
        className={cn(
          "block size-full transition-opacity duration-700",
          status === "loading" && "opacity-0",
        )}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-4 lg:bottom-6">
        <p className="shell text-xs text-white/75">Concept model. Drag to turn.</p>
      </div>
    </div>
  );
}
