import Link from "next/link";
import { BookOpen, Lock, Sparkles } from "lucide-react";
import { LANDING_COPY, type StoryItem } from "../data/sampleStories";

interface HeroShowcaseProps {
  readonly story: StoryItem;
}

const WAVEFORM_BARS = [
  24, 42, 65, 38, 78, 52, 88, 60, 44, 72, 92, 54, 36, 68, 82, 46, 30, 58, 40,
  26,
] as const;

export function HeroShowcase({ story }: HeroShowcaseProps) {
  return (
    <section
      aria-label="Giới thiệu tác phẩm nổi bật"
      className="relative overflow-hidden rounded-lg border border-line bg-gradient-to-br from-surface via-subtle/55 to-sage-soft/80 p-5 shadow-[var(--shadow-soft)] sm:p-7"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        {/* Bìa minh họa phong cách màu nước Ghibli */}
        <div className="relative flex h-56 w-full shrink-0 flex-col justify-between overflow-hidden rounded-md border border-line bg-gradient-to-b from-sage-soft via-subtle to-lantern-soft/75 p-4 shadow-xs sm:h-60 sm:w-44">
          <div className="flex items-center justify-between text-sage">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <Sparkles className="h-4 w-4 text-lantern" aria-hidden="true" />
          </div>
          <div>
            <p className="font-serif text-base font-bold leading-snug text-ink">
              {story.title}
            </p>
            <p className="mt-1 text-[11px] font-medium text-ink-secondary">
              {story.author}
            </p>
          </div>
        </div>

        {/* Thông tin xem trước & lời mời đăng nhập */}
        <div className="flex min-w-0 flex-1 flex-col gap-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-pill border border-line bg-surface px-3 py-0.5 text-xs font-semibold text-sage">
              {story.rightsLabel}
            </span>
            <span className="text-xs font-medium text-ink-secondary">
              {story.genreLabel}
            </span>
            {story.isSyntheticVoice && (
              <span className="rounded-pill bg-lantern-soft/65 px-2.5 py-0.5 text-[11px] font-medium text-ink">
                {LANDING_COPY.heroVoiceNote}
              </span>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-[1.7rem]">
              {story.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-ink-secondary">
              {story.chapterTitle}
            </p>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
              {story.summary}
            </p>
          </div>

          {/* Minh họa thời lượng audio xem trước */}
          <div className="flex items-center gap-3 pt-1">
            <span className="font-mono text-xs text-ink-secondary tabular-nums">
              Thời lượng mẫu: {story.durationLabel}
            </span>
            <div
              aria-hidden="true"
              className="hidden h-5 items-center gap-0.5 sm:flex"
            >
              {WAVEFORM_BARS.map((height, index) => (
                <span
                  key={index}
                  className="w-0.5 rounded-pill bg-sage-track/70"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/dang-nhap"
              className="inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-6 text-sm font-bold text-on-accent shadow-[var(--shadow-soft)] transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{LANDING_COPY.heroPrimaryCta}</span>
            </Link>

            <Link
              href="/dang-ky"
              className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill border border-line bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {LANDING_COPY.heroSecondaryCta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
