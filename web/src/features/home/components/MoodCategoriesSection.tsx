import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Feather,
  Globe,
  Layers,
  MoonStar,
  ScrollText,
  Sparkles,
  Trees,
  type LucideIcon,
} from "lucide-react";
import {
  formatLabels,
  originLabels,
  type GenreId,
} from "@/features/stories";
import { type GenreCategoryCard } from "../data/homeCopy";

interface ShelfItem {
  readonly key: string;
  readonly title: string;
  readonly subtitle: string;
  readonly href: string;
  readonly icon: LucideIcon;
}

function getGenreIcon(genreId: GenreId): LucideIcon {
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

const FORMAT_ITEMS: readonly ShelfItem[] = [
  {
    key: "short_story",
    title: formatLabels.short_story,
    subtitle: "Gọn gàng, vừa một buổi tối",
    href: "/kham-pha?hinh-thuc=short_story",
    icon: BookOpen,
  },
  {
    key: "novella",
    title: formatLabels.novella,
    subtitle: "Mạch kể sâu, nhiều chương",
    href: "/kham-pha?hinh-thuc=novella",
    icon: Layers,
  },
  {
    key: "novel",
    title: formatLabels.novel,
    subtitle: "Hành trình dài nhiều hồi",
    href: "/kham-pha?hinh-thuc=novel",
    icon: Compass,
  },
  {
    key: "prose",
    title: formatLabels.prose,
    subtitle: "Nhẹ nhàng, giàu chất thơ",
    href: "/kham-pha?hinh-thuc=prose",
    icon: Feather,
  },
];

const ORIGIN_ITEMS: readonly ShelfItem[] = [
  {
    key: "vietnamese",
    title: originLabels.vietnamese,
    subtitle: "Gần gũi, đậm nét quê hương",
    href: "/kham-pha?nguon-goc=vietnamese",
    icon: Trees,
  },
  {
    key: "foreign",
    title: originLabels.foreign,
    subtitle: "Tuyển chọn dịch thuật tinh tế",
    href: "/kham-pha?nguon-goc=foreign",
    icon: Globe,
  },
  {
    key: "folklore",
    title: originLabels.folklore,
    subtitle: "Cổ tích, truyền thuyết dân gian",
    href: "/kham-pha?nguon-goc=folklore",
    icon: ScrollText,
  },
  {
    key: "original",
    title: originLabels.original,
    subtitle: "Sáng tác mới tại Wicktale",
    href: "/kham-pha?nguon-goc=original",
    icon: Sparkles,
  },
];

function CategoryShelf({
  id,
  title,
  items,
}: {
  readonly id: string;
  readonly title: string;
  readonly items: readonly ShelfItem[];
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <h2
          id={id}
          className="font-serif text-lg font-bold tracking-tight text-ink sm:text-xl"
        >
          {title}
        </h2>
        <Link
          href="/kham-pha"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-xs font-semibold text-sage transition-colors hover:text-ink sm:min-h-[36px] sm:text-sm"
        >
          <span>Xem tất cả</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              className="group relative flex items-center gap-3 overflow-hidden rounded-lg border border-line bg-surface p-3.5 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-sage-soft/70 text-sage transition-colors group-hover:bg-sage-soft"
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-ink">
                  {item.title}
                </h3>
                <p className="truncate text-xs text-ink-secondary">
                  {item.subtitle}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

interface MoodCategoriesSectionProps {
  readonly categories: readonly GenreCategoryCard[];
}

export function MoodCategoriesSection({
  categories,
}: MoodCategoriesSectionProps) {
  const genreItems: ShelfItem[] = [
    ...categories.map((category) => ({
      key: category.id,
      title: category.title,
      subtitle: category.subtitle,
      href: `/kham-pha?the-loai=${category.id}`,
      icon: getGenreIcon(category.id),
    })),
    {
      key: "tinh-cam",
      title: "Tình cảm",
      subtitle: "Êm đềm, nhiều rung cảm",
      href: "/kham-pha?the-loai=tinh-cam",
      icon: Feather,
    },
  ].slice(0, 4);

  return (
    <div className="space-y-6">
      <CategoryShelf
        id="genre-heading"
        title="Khám phá theo thể loại"
        items={genreItems}
      />
      <CategoryShelf
        id="format-heading"
        title="Khám phá theo hình thức"
        items={FORMAT_ITEMS}
      />
      <CategoryShelf
        id="origin-heading"
        title="Khám phá theo nguồn gốc"
        items={ORIGIN_ITEMS}
      />
    </div>
  );
}
