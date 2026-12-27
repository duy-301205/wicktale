import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { MockStory } from "@/features/stories";
import { RecentStoriesCarousel } from "./RecentStoriesCarousel";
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

      {featured?.length ? (
        <RecentStoriesCarousel stories={featured} />
      ) : (
        <p className="text-center text-sm text-ink-secondary">
          {featured ? HOME_COPY.emptyCatalog : HOME_COPY.catalogFailed}
        </p>
      )}
    </section>
  );
}
