"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { StoryCover, type Story } from "@/features/stories";
import { getCatalogStories } from "../data/catalogStories";

const navButton =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern";

export function DiscoverRecentCarousel({
  stories,
}: {
  readonly stories: readonly Story[];
}) {
  const [startIndex, setStartIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = stories.length;

  useEffect(() => {
    if (count <= 4 || paused) return;
    const timer = window.setInterval(() => {
      if (
        !document.hidden &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setStartIndex((prev) => (prev + 1) % count);
      }
    }, 3500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (count === 0) return null;

  const visibleCount = Math.min(4, count);
  const catalogStories = getCatalogStories(stories);
  const visibleStories = Array.from(
    { length: visibleCount },
    (_, offset) => catalogStories[(startIndex + offset) % count],
  );

  const step = (delta: number) => {
    setStartIndex((prev) => (prev + delta + count) % count);
  };

  return (
    <section
      aria-labelledby="recent-discover-heading"
      className="space-y-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="recent-discover-heading"
          className="font-serif text-lg font-bold tracking-tight text-ink sm:text-xl"
        >
          Truyện mới xuất bản
        </h2>

        {count > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Truyện mới trước"
              className={navButton}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Truyện mới tiếp theo"
              className={navButton}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleStories.map((story) => (
          <Link
            key={story.id}
            href={`/truyen/${story.slug}`}
            className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
          >
            <div className="relative h-24 w-[68px] shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft shadow-xs">
              <StoryCover
                slug={story.slug}
                src={story.coverUrl}
                alt={`Bìa truyện ${story.title}`}
                fill
                sizes="68px"
                className="object-contain"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
              <h3 className="line-clamp-2 text-sm font-bold leading-snug text-ink group-hover:text-sage">
                {story.title}
              </h3>
              <p className="truncate text-xs font-medium text-ink-secondary">
                {story.author}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-ink-muted tabular-nums">
                <BookOpen
                  className="h-3.5 w-3.5 shrink-0 text-sage"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {story.chapterCountLabel || story.genreLabel}
                </span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
