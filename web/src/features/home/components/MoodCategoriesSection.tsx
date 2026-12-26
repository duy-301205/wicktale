import Link from "next/link";
import { ArrowRight, Feather, MoonStar, Trees } from "lucide-react";
import type { StoryMood } from "@/features/stories";
import { HOME_COPY, type MoodCategory } from "../data/homeCopy";

interface MoodCategoriesSectionProps {
  readonly categories: readonly MoodCategory[];
}

function getMoodIcon(mood: StoryMood) {
  switch (mood) {
    case "folk":
      return Trees;
    case "noir":
      return MoonStar;
    case "horror":
      return Feather;
  }
}

export function MoodCategoriesSection({
  categories,
}: MoodCategoriesSectionProps) {
  return (
    <section aria-labelledby="mood-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="mood-heading"
          className="text-lg font-bold tracking-tight text-ink sm:text-xl"
        >
          {HOME_COPY.moodSectionTitle}
        </h2>
        <Link
          href="/kham-pha"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-ink"
        >
          <span>{HOME_COPY.moodSectionAction}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {categories.map((category) => {
          const Icon = getMoodIcon(category.id);

          return (
            <Link
              key={category.id}
              href={`/kham-pha?mood=${category.id}`}
              className="group flex min-h-[116px] flex-col justify-between rounded-lg border border-line bg-gradient-to-br from-surface to-subtle/70 p-4 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:to-sage-soft"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-sage transition-colors group-hover:bg-sage-soft">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-pill border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-secondary">
                  {category.badge}
                </span>
              </div>

              <div className="mt-3">
                <h3 className="text-base font-bold text-ink">
                  {category.title}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  {category.subtitle}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
