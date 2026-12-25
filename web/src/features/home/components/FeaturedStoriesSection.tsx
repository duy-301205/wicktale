import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LANDING_COPY, type StoryItem } from "../data/sampleStories";

interface FeaturedStoriesSectionProps {
  readonly stories: readonly StoryItem[];
}

export function FeaturedStoriesSection({
  stories,
}: FeaturedStoriesSectionProps) {
  return (
    <section aria-labelledby="featured-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="featured-heading"
          className="text-lg font-bold tracking-tight text-ink sm:text-xl"
        >
          {LANDING_COPY.featuredSectionTitle}
        </h2>
        <Link
          href="/kham-pha"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-ink"
        >
          <span>{LANDING_COPY.featuredSectionAction}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stories.map((story) => (
          <article
            key={story.id}
            className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong"
          >
            <div className="space-y-3">
              <div className="flex items-start gap-3.5">
                {/* Bìa thu nhỏ */}
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft">
                  <Image
                    src={story.coverUrl}
                    alt={`Bìa truyện ${story.title}`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-pill bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-ink">
                    {story.genreLabel}
                  </span>
                  <h3 className="mt-1 line-clamp-1 text-base font-bold text-ink">
                    {story.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {story.author} •{" "}
                    <span className="font-mono tabular-nums">
                      {story.durationLabel}
                    </span>
                  </p>
                </div>
              </div>

              <p className="line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                {story.summary}
              </p>

              <p className="text-[11px] text-ink-muted">
                {story.rightsLabel}
                {story.isSyntheticVoice ? " • Giọng tổng hợp" : ""}
              </p>
            </div>

            <Link
              href={`/truyen/${story.slug}`}
              className="inline-flex min-h-[var(--touch-min)] w-full items-center justify-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <span>Xem chi tiết</span>
              <ArrowRight className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
