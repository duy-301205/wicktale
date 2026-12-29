import type { Story } from "@/features/stories";
import { AmbientMixerCard } from "./AmbientMixerCard";
import { GhibliCornerDecor } from "./GhibliCornerDecor";
import { HeroShowcase } from "./HeroShowcase";
import {
  AmbientCloudIllustration,
  LeafSprigDivider,
  RightsScrollIllustration,
  SyncReadingIllustration,
} from "./LandingIllustrations";

const READING_PILLARS = [
  {
    title: "Đồng bộ chữ và giọng kể",
    description:
      "Từng đoạn văn sáng lên theo nhịp giọng đọc, tự cuộn êm ái hoặc tạm dừng khi bạn cuộn tay.",
    illustration: SyncReadingIllustration,
  },
  {
    title: "Âm thanh nền tách biệt",
    description:
      "Điều chỉnh riêng tiếng mưa rơi, gió đêm hay lửa bếp để làm nền nhẹ nhàng cho buổi tối.",
    illustration: AmbientCloudIllustration,
  },
  {
    title: "Minh bạch nguồn và quyền",
    description:
      "Mỗi tác phẩm đều ghi rõ nguồn văn bản, bản quyền và thông tin giọng đọc tổng hợp.",
    illustration: RightsScrollIllustration,
  },
] as const;

export function LandingPageView({
  featured,
}: {
  featured: readonly Story[] | null;
}) {
  return (
    <div className="relative space-y-8 pb-4">
      <GhibliCornerDecor />
      <HeroShowcase featured={featured} />

      <LeafSprigDivider />

      {/* Phần giới thiệu trải nghiệm & dùng thử âm thanh nền */}
      <section
        aria-labelledby="experience-heading"
        className="relative z-10 grid items-start gap-8 pt-2 lg:grid-cols-[minmax(0,1fr)_20.5rem]"
      >
        <div className="space-y-6">
          <h2
            id="experience-heading"
            className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]"
          >
            Không gian dành cho việc đọc chậm
          </h2>

          <div className="grid gap-6 sm:grid-cols-3">
            {READING_PILLARS.map((pillar) => {
              const Illustration = pillar.illustration;
              return (
                <div
                  key={pillar.title}
                  className="space-y-2.5 text-center sm:border-r sm:border-line/70 sm:pr-5 sm:last:border-r-0 sm:last:pr-0"
                >
                  <Illustration />
                  <h3 className="text-sm font-bold text-ink sm:text-base">
                    {pillar.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <AmbientMixerCard />
      </section>
    </div>
  );
}
