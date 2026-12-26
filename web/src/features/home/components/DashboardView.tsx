"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck } from "lucide-react";
import { getAccessToken, type AuthUser } from "@/features/auth";
import {
  formatPlaybackTime,
  loadReadingQueue,
  StoryCover,
  type MockStory,
} from "@/features/stories";
import { GENRE_CATEGORIES, HOME_COPY } from "../data/homeCopy";
import { AmbientMixerCard } from "./AmbientMixerCard";
import { MoodCategoriesSection } from "./MoodCategoriesSection";
import { SleepTimerCard } from "./SleepTimerCard";

type ReadingEntry = Awaited<ReturnType<typeof loadReadingQueue>>[number];

function ResumeCard({
  entry,
  primary,
}: {
  entry: ReadingEntry;
  primary: boolean;
}) {
  const { story, chapter, progress } = entry;
  const duration = chapter.durationSeconds;
  const seconds = Math.max(0, Math.min(duration, progress.positionSeconds));
  const percent = duration > 0 ? Math.round((seconds / duration) * 100) : null;
  return (
    <article
      className={`flex items-start gap-4 rounded-lg border border-line bg-surface shadow-[var(--shadow-soft)] ${primary ? "flex-col p-5 sm:flex-row sm:items-center sm:p-7" : "p-4"}`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-md border border-line bg-sage-soft ${primary ? "h-60 w-44" : "h-20 w-16"}`}
      >
        <StoryCover
          slug={story.slug}
          src={story.coverUrl}
          alt={`Bìa truyện ${story.title}`}
          fill
          sizes={primary ? "176px" : "64px"}
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <h3
          className={`font-bold text-ink ${primary ? "text-xl" : "text-base"}`}
        >
          {story.title}
        </h3>
        <p className="text-sm text-ink-secondary">{chapter.title}</p>
        <p className="text-xs text-ink-muted">
          {story.rightsLabel}
          {chapter.isSyntheticVoice ? ` · ${HOME_COPY.voiceNote}` : ""}
        </p>
        {percent !== null && (
          <div className="flex items-center gap-3">
            <div
              role="progressbar"
              aria-label={HOME_COPY.chapterProgress}
              aria-valuenow={percent}
              className="h-1.5 flex-1 overflow-hidden rounded-pill bg-subtle"
            >
              <div
                className="h-full rounded-pill bg-sage-track"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="shrink-0 font-mono text-xs text-ink-secondary">
              {formatPlaybackTime(seconds)} / {chapter.durationLabel}
            </span>
          </div>
        )}
        <Link
          href={`/doc/${story.slug}/${chapter.slug}`}
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-4 text-xs font-bold text-on-accent hover:bg-lantern-hover"
        >
          {HOME_COPY.continue}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function DashboardView({
  user,
  featured,
}: {
  user: AuthUser;
  featured: readonly MockStory[] | null;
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

  return (
    <div className="space-y-6">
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
          <section aria-labelledby="continue-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="continue-heading"
                className="text-lg font-bold text-ink sm:text-xl"
              >
                {HOME_COPY.readingHeading}
              </h2>
              <Link
                href="/tu-sach"
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-sm font-medium text-sage hover:text-ink"
              >
                {HOME_COPY.libraryLink}{" "}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {failed ? (
              <div className="flex flex-wrap items-center gap-2">
                <p role="alert" className="text-sm text-error">
                  {HOME_COPY.readingFailed}
                </p>
                <button
                  type="button"
                  className="min-h-[var(--touch-min)] cursor-pointer px-2 text-sm font-semibold text-sage"
                  onClick={() => {
                    setFailed(false);
                    setRevision((value) => value + 1);
                  }}
                >
                  {HOME_COPY.retry}
                </button>
              </div>
            ) : !entries ? (
              <p role="status" className="text-sm text-ink-secondary">
                {HOME_COPY.readingLoading}
              </p>
            ) : entries.length === 0 ? (
              <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:p-7">
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-sage-soft text-sage"
                  >
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-ink">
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
                  href={
                    featured?.[0]
                      ? `/truyen/${featured[0].slug}`
                      : "/kham-pha"
                  }
                  className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center gap-2 rounded-pill bg-lantern px-5 text-xs font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover"
                >
                  <span>
                    {featured?.[0] ? "Đọc truyện gợi ý" : HOME_COPY.discover}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <>
                <ResumeCard entry={entries[0]} primary />
                {entries.length > 1 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {entries.slice(1).map((entry) => (
                      <ResumeCard
                        key={entry.story.id}
                        entry={entry}
                        primary={false}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-ink sm:text-xl">
                {HOME_COPY.latestHeading}
              </h2>
              <Link
                href="/kham-pha"
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 text-sm font-medium text-sage hover:text-ink"
              >
                {HOME_COPY.discover}{" "}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {featured?.length ? (
              <ul className="grid gap-4 sm:grid-cols-3">
                {featured.map((story) => (
                  <li key={story.id}>
                    <Link
                      href={`/truyen/${story.slug}`}
                      className="flex min-h-[var(--touch-min)] items-center gap-3 rounded-lg border border-line bg-surface p-3 text-sm font-semibold text-ink hover:border-line-strong"
                    >
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-sm bg-sage-soft">
                        <StoryCover
                          slug={story.slug}
                          src={story.coverUrl}
                          alt={`Bìa truyện ${story.title}`}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      {story.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-secondary">
                {featured ? HOME_COPY.emptyCatalog : HOME_COPY.catalogFailed}
              </p>
            )}
          </section>
          <MoodCategoriesSection categories={GENRE_CATEGORIES} />
        </div>
        <aside
          aria-label="Tiện ích đọc đêm"
          className="space-y-5 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]"
        >
          <SleepTimerCard />
          <AmbientMixerCard />
          <section className="flex items-start gap-3 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-sage"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-ink">
                {HOME_COPY.rightsNoticeTitle}
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {HOME_COPY.rightsNoticeBody}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
