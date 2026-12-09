"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";

import type { ProductMedia } from "@/data/products";
import { cn } from "@/lib/utils";

/**
 * Product media viewer: a main stage (first item = the screen recording,
 * autoplaying muted) and a thumbnail strip of every other video and
 * screenshot. Arrow keys move through the items when the strip has focus.
 */
export function MediaGallery({ media, title }: { media: ProductMedia[]; title: string }) {
  const [index, setIndex] = useState(0);
  const current = media[index];
  const videoRef = useRef<HTMLVideoElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);

  const go = (next: number) => setIndex((next + media.length) % media.length);

  useEffect(() => {
    // Keep the selected thumbnail in view on small screens.
    const thumb = stripRef.current?.children[index] as HTMLElement | undefined;
    thumb?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [index]);

  if (!current) return null;
  const isVideo = current.kind === "video";
  const autoplay = isVideo && !current.sound;

  return (
    <div>
      <div className="group relative overflow-hidden rounded-xl border border-border bg-black">
        {isVideo ? (
          <video
            key={current.src}
            ref={videoRef}
            src={current.src}
            poster={current.poster}
            aria-label={current.alt}
            className="aspect-video w-full object-contain"
            controls
            playsInline
            preload="metadata"
            muted={autoplay}
            autoPlay={autoplay}
            loop={autoplay}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={current.src} src={current.src} alt={current.alt} className="aspect-[16/10] w-full object-cover" />
        )}
        {media.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-opacity hover:bg-black/80 sm:flex sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-opacity hover:bg-black/80 sm:flex sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </>
        ) : null}
      </div>
      <p className="mt-2 flex justify-between gap-4 text-[13px] text-muted-foreground" aria-live="polite">
        <span>{current.caption ?? current.alt}</span>
        <span className="shrink-0 tabular-nums">
          {index + 1} / {media.length}
        </span>
      </p>

      <ul
        ref={stripRef}
        aria-label={`${title} screenshots and videos`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          else if (e.key === "ArrowLeft") go(index - 1);
          else return;
          e.preventDefault();
        }}
        className="mt-3 flex snap-x gap-2 overflow-x-auto pb-2"
      >
        {media.map((item, i) => (
          <li key={item.src} className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${item.caption ?? item.alt}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "relative block w-28 overflow-hidden rounded-md border-2 transition-colors sm:w-32",
                i === index ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.poster ?? item.src} alt="" loading="lazy" className="aspect-[16/10] w-full bg-surface object-cover" />
              {item.kind === "video" ? (
                <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <span className="flex size-7 items-center justify-center rounded-full bg-white/90 text-black">
                    <Play aria-hidden="true" className="ml-0.5 size-3.5 fill-current" />
                  </span>
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
