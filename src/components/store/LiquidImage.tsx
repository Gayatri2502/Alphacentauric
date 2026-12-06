"use client";

import { useEffect, useId, useRef, useState } from "react";

import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

/**
 * Product image that ripples like liquid while hovered.
 *
 * How it works: an inline SVG filter (feTurbulence makes a noise pattern,
 * feDisplacementMap shifts the image's pixels along it). While the pointer is
 * over the image we animate the noise frequency and displacement strength.
 * The filter is attached only during hover, so idle cards cost nothing.
 * Skipped on touch screens and for visitors who ask for reduced motion.
 * Settings: storeConfig.liquidHover.
 */
export function LiquidImage({
  src,
  alt,
  className,
  fit = "cover",
}: {
  src: string;
  alt: string;
  className?: string;
  fit?: "cover" | "contain";
}) {
  const { enabled, intensity, frequency, durationMs } = storeConfig.liquidHover;
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const turbulence = useRef<SVGFETurbulenceElement>(null);
  const displacement = useRef<SVGFEDisplacementMapElement>(null);
  const frame = useRef<number>(0);
  const hovering = useRef(false);
  const strength = useRef(0);
  const [active, setActive] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAllowed(enabled && fine && !reduced);
    return () => cancelAnimationFrame(frame.current);
  }, [enabled]);

  function loop(start: number) {
    const tick = (now: number) => {
      const t = ((now - start) % durationMs) / durationMs;
      // Ease the strength towards 1 while hovered and back to 0 after.
      strength.current += ((hovering.current ? 1 : 0) - strength.current) * 0.12;
      const wave = Math.sin(t * Math.PI * 2);
      turbulence.current?.setAttribute(
        "baseFrequency",
        `${(frequency * (1 + 0.35 * wave)).toFixed(4)} ${(frequency * 1.6 * (1 - 0.35 * wave)).toFixed(4)}`,
      );
      displacement.current?.setAttribute("scale", (intensity * strength.current).toFixed(2));
      if (!hovering.current && strength.current < 0.02) {
        setActive(false);
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  }

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onPointerEnter={() => {
        if (!allowed) return;
        hovering.current = true;
        setActive(true);
        loop(performance.now());
      }}
      onPointerLeave={() => {
        hovering.current = false;
      }}
    >
      {allowed ? (
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence ref={turbulence} type="fractalNoise" baseFrequency={`${frequency} ${frequency * 1.6}`} numOctaves={2} seed={3} result="noise" />
            <feDisplacementMap ref={displacement} in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={active ? { filter: `url(#${filterId})` } : undefined}
        className={cn(
          "h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]",
          fit === "cover" ? "object-cover" : "object-contain p-4",
        )}
      />
    </div>
  );
}
