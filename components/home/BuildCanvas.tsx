"use client";

import Image from "next/image";
import type { MotionValue } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { images } from "@/data/images";
import { prefersLightPage } from "@/lib/device";
import { cn } from "@/lib/utils";
import type { BuildScene } from "./buildScene";

/** Resolves when the page has loaded and the main thread has a quiet moment. */
function whenIdle() {
  return new Promise<void>((resolve) => {
    const wait = () =>
      "requestIdleCallback" in window
        ? requestIdleCallback(() => resolve(), { timeout: 1200 })
        : setTimeout(resolve, 200);
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
  });
}

/**
 * Loads Three.js once the page is usable. Shows a site photo if WebGL is
 * missing or the visitor is saving data.
 */
export function BuildCanvas({
  progress,
  still,
}: {
  progress: MotionValue<number>;
  still: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BuildScene>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let cleanup = () => {};

    whenIdle()
      .then(() => {
        if (prefersLightPage()) throw new Error("Saving data");
        return import("./buildScene");
      })
      .then(async ({ createBuildScene }) => {
        if (cancelled) return;
        const read = () => (still ? 1 : progress.get());
        const scene = await createBuildScene(canvas, { progress: read(), still });
        if (cancelled) return scene.dispose();
        scene.setProgress(read());
        sceneRef.current = scene;
        const stop = progress.on("change", () => scene.setProgress(read()));
        const visibility = new IntersectionObserver(([entry]) =>
          scene.setActive(entry.isIntersecting),
        );
        visibility.observe(canvas);
        cleanup = () => {
          stop();
          visibility.disconnect();
          scene.dispose();
          sceneRef.current = null;
        };
        return scene.ready;
      })
      .then(() => {
        if (!cancelled) setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [progress, still]);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const scene = sceneRef.current;
    if (!scene) return;
    if (grab.current) {
      const touch = event.pointerType === "touch";
      scene.drag(
        event.clientX - grab.current.x,
        touch ? 0 : event.clientY - grab.current.y,
      );
      grab.current = { x: event.clientX, y: event.clientY };
    }
  }

  const release = () => {
    grab.current = null;
  };

  if (status === "failed")
    return (
      <Image
        src={images.concretePiers.src}
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-60"
      />
    );

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        grab.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <canvas
        ref={canvasRef}
        className={cn(
          "block size-full transition-opacity duration-700",
          status === "loading" && "opacity-0",
        )}
      />
    </div>
  );
}
