"use client";

import Link from "next/link";
import { ArrowRight, BookMarked, BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import type { AuthUser } from "@/features/auth";
import {
  CONTINUE_STORIES,
  HERO_STORY,
  LANDING_COPY,
  MOOD_CATEGORIES,
} from "../data/sampleStories";
import { AmbientMixerCard } from "./AmbientMixerCard";
import { MoodCategoriesSection } from "./MoodCategoriesSection";
import { PlayStoryButton } from "./PlayStoryButton";
import { SleepTimerCard } from "./SleepTimerCard";

interface DashboardViewProps {
  readonly user: AuthUser;
}

const WAVEFORM_BARS = [
  24, 42, 65, 38, 78, 52, 88, 60, 44, 72, 92, 54, 36, 68, 82, 46, 30, 58, 40,
  26,
] as const;

export function DashboardView({ user }: DashboardViewProps) {
  return (
    <div className="space-y-6">
      {/* Lời chào cá nhân hóa */}
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Chào buổi tối, {user.name}
        </h1>
        <p className="text-sm text-ink-secondary sm:text-base">
          Đèn đã thắp. Tiếp tục câu chuyện đêm nay của bạn.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-8">
          {/* Hero tiếp tục nghe & đọc */}
          <section
            aria-label="Truyện đang nghe dở"
            className="relative overflow-hidden rounded-lg border border-line bg-gradient-to-br from-surface via-subtle/55 to-sage-soft/80 p-5 shadow-[var(--shadow-soft)] sm:p-7"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="relative flex h-56 w-full shrink-0 flex-col justify-between overflow-hidden rounded-md border border-line bg-gradient-to-b from-sage-soft via-subtle to-lantern-soft/75 p-4 shadow-xs sm:h-60 sm:w-44">
                <div className="flex items-center justify-between text-sage">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <Sparkles
                    className="h-4 w-4 text-lantern"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="font-serif text-base font-bold leading-snug text-ink">
                    {HERO_STORY.title}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-ink-secondary">
                    {HERO_STORY.author}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-pill border border-line bg-surface px-3 py-0.5 text-xs font-semibold text-sage">
                    {HERO_STORY.rightsLabel}
                  </span>
                  <span className="text-xs font-medium text-ink-secondary">
                    {HERO_STORY.genreLabel}
                  </span>
                  {HERO_STORY.isSyntheticVoice && (
                    <span className="rounded-pill bg-lantern-soft/65 px-2.5 py-0.5 text-[11px] font-medium text-ink">
                      {LANDING_COPY.heroVoiceNote}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-[1.7rem]">
                    {HERO_STORY.title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-ink-secondary">
                    {HERO_STORY.chapterTitle}
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="relative h-2 flex-1 overflow-hidden rounded-pill bg-surface/90">
                    <div
                      className="h-full rounded-pill bg-gradient-to-r from-sage to-lantern"
                      style={{ width: `${HERO_STORY.progressPercent}%` }}
                    />
                  </div>
                  <span className="shrink-0 font-mono text-xs text-ink-secondary tabular-nums">
                    {HERO_STORY.currentTimeLabel} / {HERO_STORY.durationLabel}
                  </span>
                  <div
                    aria-hidden="true"
                    className="hidden h-6 items-center gap-0.5 sm:flex"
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

                <div className="pt-1">
                  <PlayStoryButton
                    story={HERO_STORY}
                    label="Tiếp tục nghe & đọc (Sync)"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Tiếp tục đọc & nghe */}
          <section aria-labelledby="continue-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="continue-heading"
                className="text-lg font-bold tracking-tight text-ink sm:text-xl"
              >
                Tiếp tục đọc &amp; nghe
              </h2>
              <Link
                href="/tu-sach"
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-ink"
              >
                <span>Xem tủ sách của tôi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {CONTINUE_STORIES.map((story) => {
                const actionLabel =
                  story.progressPercent >= 80 ? "Đọc lại" : "Nghe tiếp";

                return (
                  <article
                    key={story.id}
                    className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-20 w-16 shrink-0 flex-col justify-between rounded-sm border border-line bg-gradient-to-b from-sage-soft to-subtle p-2">
                        <BookMarked
                          className="h-3.5 w-3.5 text-sage"
                          aria-hidden="true"
                        />
                        <span className="line-clamp-2 font-serif text-[10px] font-semibold leading-tight text-ink">
                          {story.title}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-1 text-base font-bold text-ink">
                          {story.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-ink-secondary">
                          {story.progressPercent}% • {story.chapterTitle}
                        </p>
                        <p className="mt-1.5 text-[11px] text-ink-muted">
                          {story.rightsLabel}
                          {story.isSyntheticVoice ? " • Giọng tổng hợp" : ""}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-pill bg-subtle">
                        <div
                          className="h-full rounded-pill bg-sage-track"
                          style={{ width: `${story.progressPercent}%` }}
                        />
                      </div>
                      <PlayStoryButton
                        story={story}
                        label={actionLabel}
                        variant="secondary"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <MoodCategoriesSection categories={MOOD_CATEGORIES} />
        </div>

        <aside
          aria-label="Tiện ích đọc đêm"
          className="space-y-5 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]"
        >
          <SleepTimerCard />
          <AmbientMixerCard />

          <section className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-sage"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-xs font-bold tracking-wide text-ink uppercase">
                  {LANDING_COPY.rightsNoticeTitle}
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {LANDING_COPY.rightsNoticeBody}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
