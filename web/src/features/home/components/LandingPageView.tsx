import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { MockStory } from "@/features/stories";
import { AmbientMixerCard } from "./AmbientMixerCard";
import { HeroShowcase } from "./HeroShowcase";

const READING_PILLARS = [
  {
    title: "Đồng bộ chữ và giọng kể",
    description:
      "Từng đoạn văn sáng lên theo nhịp giọng đọc, tự cuộn êm ái hoặc tạm dừng khi bạn cuộn tay.",
  },
  {
    title: "Âm thanh nền tách biệt",
    description:
      "Điều chỉnh riêng tiếng mưa rơi, gió đêm hay lửa bếp để làm nền nhẹ nhàng cho buổi tối.",
  },
  {
    title: "Minh bạch nguồn và quyền",
    description:
      "Mỗi tác phẩm đều ghi rõ nguồn văn bản, bản quyền và thông tin giọng đọc tổng hợp.",
  },
] as const;

export function LandingPageView({
  featured,
}: {
  featured: readonly MockStory[] | null;
}) {
  return (
    <div className="space-y-14 pb-6">
      <HeroShowcase featured={featured} />

      {/* Phần giới thiệu trải nghiệm & dùng thử âm thanh nền */}
      <section
        aria-labelledby="experience-heading"
        className="grid items-start gap-10 border-t border-line pt-12 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="experience-heading"
              className="text-2xl font-bold tracking-tight text-ink"
            >
              Không gian dành cho việc đọc chậm
            </h2>
            <Link
              href="/kham-pha"
              className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-sm font-semibold text-sage transition-colors hover:text-ink"
            >
              <span>Xem toàn bộ kho truyện</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {READING_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="space-y-2 border-t border-line pt-4"
              >
                <h3 className="text-base font-bold text-ink">{pillar.title}</h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <AmbientMixerCard />
      </section>
    </div>
  );
}
