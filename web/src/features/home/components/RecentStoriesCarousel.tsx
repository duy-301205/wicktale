"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StoryCover, type MockStory } from "@/features/stories";

const control =
  "inline-flex size-[var(--touch-min)] cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern";

export function RecentStoriesCarousel({
  stories,
}: {
  stories: readonly MockStory[];
}) {
  const [index, setIndex] = useState(0);
  const [pointing, setPointing] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = stories.length;
  const active = index % count;
  const story = stories[active];

  useEffect(() => {
    if (count < 2 || pointing || focused) return;
    const timer = window.setInterval(() => {
      if (
        !document.hidden &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setIndex((current) => (current + 1) % count);
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [count, pointing, focused]);

  function move(direction: number) {
    setIndex((current) => (current + direction + count) % count);
  }

  return (
    <section
      aria-label="Truyện mới xuất bản"
      className="mx-auto max-w-4xl space-y-4 xl:max-w-full"
      onMouseEnter={() => setPointing(true)}
      onMouseLeave={() => setPointing(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div className="relative h-64 overflow-hidden sm:h-80">
        {stories.map((item, position) => {
          const forward = (position - active + count) % count;
          const offset = forward > count / 2 ? forward - count : forward;
          return (
            <div
              key={item.id}
              className="absolute top-1/2 left-1/2 aspect-[2/3] w-36 overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--shadow-soft)] motion-safe:transition-[transform,opacity] motion-safe:duration-500 sm:w-48"
              style={{
                transform: `translate(${offset * 92 - 50}%, -50%) scale(${1 - Math.abs(offset) * 0.14})`,
                opacity:
                  offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.55 : 0.25,
                zIndex: 3 - Math.abs(offset),
              }}
            >
              <StoryCover
                slug={item.slug}
                src={item.coverUrl}
                alt=""
                fill
                sizes="(min-width: 640px) 192px, 144px"
                className="object-contain"
              />
              {offset === 0 && (
                <Link
                  href={`/truyen/${item.slug}`}
                  aria-label={`Xem truyện ${item.title}`}
                  className="absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-lantern"
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-2 sm:gap-4">
        {count > 1 && (
          <button
            type="button"
            className={control}
            onClick={() => move(-1)}
            aria-label="Truyện trước"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0 px-2 py-1 text-center">
          <h2 className="text-base font-bold text-ink">{story.title}</h2>
          <p className="text-sm text-ink-secondary">
            {story.genreLabel} · {story.author}
          </p>
        </div>
        {count > 1 && (
          <button
            type="button"
            className={control}
            onClick={() => move(1)}
            aria-label="Truyện tiếp theo"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
