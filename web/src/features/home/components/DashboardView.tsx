"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Moon,
  Play,
} from "lucide-react";
import { getAccessToken, type AuthUser } from "@/features/auth";
import {
  formatPlaybackTime,
  loadReadingQueue,
  StoryCover,
  type Story,
} from "@/features/stories";
import { GENRE_CATEGORIES, HOME_COPY } from "../data/homeCopy";
import { MoodCategoriesSection } from "./MoodCategoriesSection";
import { TodayStatsCard } from "./TodayStatsCard";

type ReadingEntry = Awaited<ReturnType<typeof loadReadingQueue>>[number];

function FeaturedResumeCard({ entry }: { readonly entry: ReadingEntry }) {
  const { story, chapter, progress } = entry;
  const duration = chapter.durationSeconds;
  const seconds = Math.max(0, Math.min(duration, progress.positionSeconds));
  const percent =
    chapter.hasAudio && duration > 0
      ? Math.round((seconds / duration) * 100)
      : null;

  return (
    <article className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:p-5">
      <div className="relative aspect-[2/3] w-32 shrink-0 overflow-hidden rounded-md border border-line bg-sage-soft sm:w-36">
        <StoryCover
          slug={story.slug}
          src={story.coverUrl}
          alt={`Bìa truyện ${story.title}`}
          fill
          sizes="(min-width: 640px) 144px, 128px"
          className="object-contain"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3.5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-pill border border-line bg-page px-3 py-1 text-xs font-medium text-ink-secondary">
            {chapter.hasAudio ? (
              <>
                <Headphones
                  className="h-3.5 w-3.5 text-sage"
                  aria-hidden="true"
                />
                <span>Đang đọc và nghe</span>
              </>
            ) : (
              <>
                <BookOpen
                  className="h-3.5 w-3.5 text-sage"
                  aria-hidden="true"
                />
                <span>Đang đọc</span>
              </>
            )}
          </div>

          <h2 className="font-serif text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {story.title}
          </h2>
          <p className="text-sm text-ink-secondary">{chapter.title}</p>
        </div>

        <div className="space-y-3">
          {percent !== null && (
            <div className="flex items-center gap-3">
              <div
                role="progressbar"
                aria-label={HOME_COPY.chapterProgress}
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 flex-1 overflow-hidden rounded-pill bg-subtle"
              >
                <div
                  className="h-full rounded-pill bg-sage-track"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="shrink-0 font-mono text-xs text-ink-secondary tabular-nums">
                {formatPlaybackTime(seconds)} / {chapter.durationLabel}
              </span>
            </div>
          )}

          <div>
            <Link
              href={`/doc/${story.slug}/${chapter.slug}`}
              className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line-strong/35 bg-lantern px-5 text-sm font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:min-h-[40px]"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>
                {chapter.hasAudio ? HOME_COPY.continue : "Đọc tiếp"}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function CompactResumeCard({ entry }: { readonly entry: ReadingEntry }) {
  const { story, chapter, progress } = entry;
  const duration = chapter.durationSeconds;
  const seconds = Math.max(0, Math.min(duration, progress.positionSeconds));
  const percent = progress.completed
    ? 100
    : chapter.hasAudio && duration > 0
      ? Math.round((seconds / duration) * 100)
      : 0;

  return (
    <Link
      href={`/doc/${story.slug}/${chapter.slug}`}
      className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
    >
      <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft">
        <StoryCover
          slug={story.slug}
          src={story.coverUrl}
          alt={`Bìa truyện ${story.title}`}
          fill
          sizes="56px"
          className="object-contain"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="truncate text-sm font-bold text-ink group-hover:text-sage">
          {story.title}
        </h3>
        <p className="truncate text-xs text-ink-secondary">{story.author}</p>
        <p className="truncate text-xs text-ink-muted">{chapter.title}</p>

        <div className="flex items-center gap-2 pt-0.5">
          <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-subtle">
            <div
              className="h-full rounded-pill bg-sage-track"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="shrink-0 font-mono text-[11px] font-semibold text-ink-secondary tabular-nums">
            {percent}%
          </span>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-page text-sage transition-colors group-hover:border-line-strong group-hover:bg-sage-soft"
      >
        <Play className="h-3.5 w-3.5 fill-current" />
      </span>
    </Link>
  );
}

export function DashboardView({
  user,
  featured,
}: {
  user: AuthUser;
  featured: readonly Story[] | null;
}) {
  const [entries, setEntries] = useState<ReadingEntry[]>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(8000),
    ]);
    void getAccessToken()
      .then((token) => loadReadingQueue(token, signal))
      .then(
        (items) => {
          if (!controller.signal.aborted) setEntries(items);
        },
        () => {
          if (!controller.signal.aborted) setFailed(true);
        },
      );
    return () => controller.abort();
  }, [revision, user.id]);

  useEffect(() => {
    const onProgressSaved = () => {
      setRevision((value) => value + 1);
    };
    window.addEventListener("wicktale:progress-saved", onProgressSaved);
    return () => {
      window.removeEventListener("wicktale:progress-saved", onProgressSaved);
    };
  }, []);

  const primaryEntry = entries?.[0];
  const secondaryEntries = entries ? entries.slice(1, 4) : [];

  return (
    <div className="space-y-7">
      {/* Lời chào */}
      <header className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-lantern-soft/75 text-lantern-hover"
        >
          <Moon className="h-4.5 w-4.5 fill-current" />
        </span>
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
            Chào buổi tối, {user.name}
          </h1>
        </div>
      </header>

      {/* Hàng 1: Đang đọc nổi bật + Thống kê hôm nay */}
      <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_19.5rem]">
        {failed ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
            <p role="alert" className="text-sm text-error">
              {HOME_COPY.readingFailed}
            </p>
            <button
              type="button"
              className="min-h-[var(--touch-min)] cursor-pointer rounded-pill border border-line bg-page px-4 text-xs font-semibold text-sage hover:border-line-strong"
              onClick={() => {
                setFailed(false);
                setRevision((value) => value + 1);
              }}
            >
              {HOME_COPY.retry}
            </button>
          </div>
        ) : !entries ? (
          <div className="flex items-center rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
            <p role="status" className="text-sm text-ink-secondary">
              {HOME_COPY.readingLoading}
            </p>
          </div>
        ) : !primaryEntry ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-sage-soft text-sage"
              >
                <BookOpen className="h-5 w-5" />
              </span>
              <div className="space-y-1">
                <p className="font-serif text-lg font-bold text-ink">
                  {HOME_COPY.readingEmpty}
                </p>
                <p className="text-sm text-ink-secondary">
                  {featured?.[0]
                    ? `Bắt đầu buổi tối với “${featured[0].title}” hoặc chọn một câu chuyện trong kho.`
                    : "Chọn một câu chuyện trong kho để bắt đầu đọc và nghe."}
                </p>
              </div>
            </div>
            <Link
              href={featured?.[0] ? `/truyen/${featured[0].slug}` : "/kham-pha"}
              className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-2 rounded-pill bg-lantern px-5 text-xs font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover"
            >
              <span>
                {featured?.[0] ? "Đọc truyện gợi ý" : HOME_COPY.discover}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <FeaturedResumeCard entry={primaryEntry} />
        )}

        <TodayStatsCard userId={user.id} />
      </div>

      {/* Hàng 2: Đọc tiếp (các truyện đang đọc dở khác) hoặc Truyện mới xuất bản */}
      {secondaryEntries.length > 0 ? (
        <section aria-labelledby="continue-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="continue-heading"
              className="font-serif text-lg font-bold tracking-tight text-ink sm:text-xl"
            >
              Đọc tiếp
            </h2>
            <Link
              href="/tu-sach"
              className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-xs font-semibold text-sage transition-colors hover:text-ink sm:min-h-[36px] sm:text-sm"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {secondaryEntries.map((entry) => (
              <CompactResumeCard key={entry.story.id} entry={entry} />
            ))}
          </div>
        </section>
      ) : featured?.length ? (
        <section aria-labelledby="latest-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="latest-heading"
              className="font-serif text-lg font-bold tracking-tight text-ink sm:text-xl"
            >
              {HOME_COPY.latestHeading}
            </h2>
            <Link
              href="/kham-pha"
              className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-xs font-semibold text-sage transition-colors hover:text-ink sm:min-h-[36px] sm:text-sm"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 3).map((story) => (
              <Link
                key={story.id}
                href={`/truyen/${story.slug}`}
                className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/30"
              >
                <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft">
                  <StoryCover
                    slug={story.slug}
                    src={story.coverUrl}
                    alt={`Bìa truyện ${story.title}`}
                    fill
                    sizes="56px"
                    className="object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="truncate text-sm font-bold text-ink group-hover:text-sage">
                    {story.title}
                  </h3>
                  <p className="truncate text-xs text-ink-secondary">
                    {story.author}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {story.genreLabel}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-page text-sage transition-colors group-hover:border-line-strong group-hover:bg-sage-soft"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Hàng 3+: Khám phá theo Thể loại, Hình thức, Nguồn gốc */}
      <MoodCategoriesSection categories={GENRE_CATEGORIES} />
    </div>
  );
}
