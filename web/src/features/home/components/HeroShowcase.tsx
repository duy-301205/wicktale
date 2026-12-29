import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Story } from "@/features/stories";
import { RecentStoriesCarousel } from "./RecentStoriesCarousel";
import { HOME_COPY } from "../data/homeCopy";

export function HeroShowcase({
  featured,
}: {
  featured: readonly Story[] | null;
}) {
  return (
    <section
      aria-label="Giới thiệu Wicktale"
      className="relative z-10 space-y-4 pt-0 pb-1 sm:pt-1"
    >
      {/* Tiêu đề kiến trúc toàn chiều rộng, không nhốt trong split 50/50 */}
      <div className="mx-auto max-w-xl space-y-2.5 text-center">
        <h1 className="font-serif text-2xl font-bold tracking-[-0.02em] leading-[1.15] text-ink sm:text-4xl">
          Đèn đêm kể chuyện cho những giờ đọc chậm
        </h1>
        <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-secondary">
          Đọc truyện chữ và nghe giọng kể đồng bộ cùng tiếng mưa, gió đêm dịu
          nhẹ.
        </p>
        <div className="pt-0.5">
          <Link
            href="/dang-nhap"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-pill border border-line-strong/35 bg-lantern px-6 text-sm font-bold text-on-accent shadow-[var(--shadow-soft)] transition-colors duration-200 ease-out hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:min-h-[40px]"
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
