import Link from "next/link";
import { ArrowRight, BookOpen, Feather, MoonStar, Trees } from "lucide-react";
import type { GenreId } from "@/features/stories";
import { HOME_COPY, type GenreCategoryCard } from "../data/homeCopy";

interface MoodCategoriesSectionProps {
  readonly categories: readonly GenreCategoryCard[];
}

function getGenreIcon(genreId: GenreId) {
  switch (genreId) {
    case "doi-thuong":
    case "co-tich":
    case "dan-gian":
      return Trees;
    case "trinh-tham":
    case "hien-thuc":
    case "hien-thuc-xa-hoi":
      return MoonStar;
    case "tam-ly":
      return Feather;
    default:
      return BookOpen;
  }
}

export function MoodCategoriesSection({
  categories,
}: MoodCategoriesSectionProps) {
  return (
    <section aria-labelledby="genre-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="genre-heading"
          className="text-lg font-bold tracking-tight text-ink sm:text-xl"
        >
          {HOME_COPY.genreSectionTitle}
        </h2>
        <Link
          href="/kham-pha"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-ink"
        >
          <span>{HOME_COPY.genreSectionAction}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {categories.map((category) => {
          const Icon = getGenreIcon(category.id);

          return (
            <Link
              key={category.id}
              href={`/kham-pha?the-loai=${category.id}`}
              className="group flex min-h-[112px] flex-col justify-between rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/35"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-page text-sage transition-colors group-hover:bg-sage-soft">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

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
