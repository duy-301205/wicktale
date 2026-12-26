import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StoryCover, type MockStory } from "@/features/stories";
import { HOME_COPY } from "../data/homeCopy";

export function HeroShowcase({
  featured,
}: {
  featured: readonly MockStory[] | null;
}) {
  return (
    <section
      aria-label="Giới thiệu Wicktale"
      className="space-y-10 pt-2 pb-6 sm:pt-4"
    >
      {/* Tiêu đề kiến trúc toàn chiều rộng, không nhốt trong split 50/50 */}
      <div className="mx-auto max-w-3xl space-y-5 text-center">
        <h1 className="text-4xl font-bold tracking-[-0.03em] leading-[1.06] text-ink sm:text-5xl lg:text-[3.5rem]">
          Đèn đêm kể chuyện cho những giờ đọc chậm
        </h1>
        <p className="mx-auto max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
          Đọc truyện chữ và nghe giọng kể đồng bộ cùng tiếng mưa, gió đêm dịu
          nhẹ.
        </p>
        <div className="pt-1">
          <Link
            href="/dang-nhap"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-pill bg-lantern px-7 text-sm font-bold text-on-accent shadow-[var(--shadow-soft)] transition-colors duration-200 ease-out hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
          >
            <span>Đăng nhập để đọc &amp; nghe</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Dải 3 bìa tác phẩm nổi bật ngay trong màn hình đầu */}
      <div className="grid gap-6 sm:grid-cols-3">
        {featured?.map((story, index) => (
          <Link
            key={story.id}
            href={`/truyen/${story.slug}`}
            className="group block space-y-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lantern"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--shadow-soft)] transition-transform duration-200 ease-out group-hover:-translate-y-1">
              <StoryCover
                slug={story.slug}
                src={story.coverUrl}
                alt={`Bìa truyện ${story.title}`}
                fill
                priority={index === 0}
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="space-y-1 px-0.5">
              <h2 className="text-base font-bold leading-snug text-ink group-hover:text-sage">
                {story.title}
              </h2>
              <p className="text-sm text-ink-secondary">
                {story.genreLabel} · {story.author}
              </p>
            </div>
          </Link>
        ))}
        {(!featured || featured.length === 0) && (
          <p className="sm:col-span-3 text-center text-sm text-ink-secondary">
            {featured ? HOME_COPY.emptyCatalog : HOME_COPY.catalogFailed}
          </p>
        )}
      </div>
    </section>
  );
}
