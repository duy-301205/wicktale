"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Lock,
  Pause,
  Play,
} from "lucide-react";
import { useAuthStore } from "@/features/auth";
import { WicktaleLoader } from "@/features/layout";
import { usePlayerStore } from "@/features/player";
import type { MockStory, StoryChapter } from "../types/story";

interface StoryReaderViewProps {
  readonly story: MockStory;
  readonly chapter: StoryChapter;
}

type ReaderFont = "serif" | "sans";
type ReaderSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<ReaderSize, string> = {
  sm: "text-base leading-7",
  md: "text-lg leading-8",
  lg: "text-xl leading-9",
};

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function StoryReaderView({ story, chapter }: StoryReaderViewProps) {
  const { user, hasHydrated } = useAuthStore();
  const { currentTrack, isPlaying, selectTrack, togglePlay } = usePlayerStore();

  const [fontFamily, setFontFamily] = useState<ReaderFont>("serif");
  const [fontSize, setFontSize] = useState<ReaderSize>("md");
  const [activeSegmentId, setActiveSegmentId] = useState<string>(
    chapter.segments[0]?.id ?? ""
  );

  if (!hasHydrated) {
    return <WicktaleLoader label="Đang mở trang đọc..." />;
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-lg border border-line bg-surface p-6 text-center shadow-[var(--shadow-soft)] sm:p-10">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-lantern-soft/70 text-lantern">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
          Đăng nhập để đọc chương truyện này
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          {story.title} — {chapter.title}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dang-nhap"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill bg-lantern px-6 text-sm font-bold text-on-accent"
          >
            Đăng nhập ngay
          </Link>
          <Link
            href={`/truyen/${story.slug}`}
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill border border-line bg-page px-5 text-sm font-semibold text-ink hover:bg-sage-soft"
          >
            Quay lại chi tiết
          </Link>
        </div>
      </section>
    );
  }

  const currentIndex = story.chapters.findIndex(
    (item) => item.slug === chapter.slug
  );
  const prevChapter =
    currentIndex > 0 ? story.chapters[currentIndex - 1] : undefined;
  const nextChapter =
    currentIndex >= 0 && currentIndex < story.chapters.length - 1
      ? story.chapters[currentIndex + 1]
      : undefined;

  const isSameTrack =
    currentTrack?.storyId === story.id &&
    currentTrack?.chapterTitle === chapter.title;
  const isChapterPlaying = isSameTrack && isPlaying;

  const handleToggleAudio = () => {
    if (isSameTrack) {
      togglePlay();
      return;
    }

    selectTrack({
      storyId: story.id,
      title: story.title,
      chapterTitle: chapter.title,
      rightsLabel: story.rightsLabel,
      durationLabel: chapter.durationLabel,
      isSyntheticVoice: chapter.isSyntheticVoice,
    });
  };

  return (
    <div className="rounded-lg border border-line bg-surface text-ink shadow-[var(--shadow-soft)] transition-colors duration-300">
      {/* Thanh công cụ đọc */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
        <Link
          href={`/truyen/${story.slug}`}
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-page px-3.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
          <span>Chi tiết truyện</span>
        </Link>

        {/* Tùy chỉnh nhanh: Font, Cỡ chữ & Nghe đồng bộ */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Chọn kiểu chữ"
            className="flex items-center gap-1 rounded-pill border border-line bg-page p-1"
          >
            <button
              type="button"
              onClick={() => setFontFamily("serif")}
              aria-pressed={fontFamily === "serif"}
              className={`min-h-[34px] rounded-pill px-3 text-xs font-medium ${
                fontFamily === "serif"
                  ? "bg-sage-soft font-semibold text-ink"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Có chân
            </button>
            <button
              type="button"
              onClick={() => setFontFamily("sans")}
              aria-pressed={fontFamily === "sans"}
              className={`min-h-[34px] rounded-pill px-3 text-xs font-medium ${
                fontFamily === "sans"
                  ? "bg-sage-soft font-semibold text-ink"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Hiện đại
            </button>
          </div>

          <div
            role="group"
            aria-label="Chọn cỡ chữ"
            className="flex items-center gap-1 rounded-pill border border-line bg-page p-1"
          >
            {(["sm", "md", "lg"] as const).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setFontSize(size)}
                aria-pressed={fontSize === size}
                className={`min-h-[34px] rounded-pill px-2.5 text-xs font-semibold uppercase ${
                  fontSize === size
                    ? "bg-sage-soft text-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                {size === "sm" ? "A-" : size === "md" ? "A" : "A+"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleAudio}
            className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-4 text-xs font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover"
          >
            {isChapterPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            )}
            <span>{isChapterPlaying ? "Đang nghe" : "Nghe đồng bộ"}</span>
          </button>
        </div>
      </div>

      {/* Vùng văn bản đọc căn giữa */}
      <article className="mx-auto max-w-[68ch] px-5 py-10 sm:px-8 sm:py-12">
        <header className="border-b border-line pb-6">
          <p className="text-xs font-semibold tracking-wide text-sage uppercase">
            {story.title}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {chapter.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Headphones className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              <span>
                {chapter.isSyntheticVoice ? "Giọng tổng hợp" : "Giọng thu"} •{" "}
                {chapter.voice}
              </span>
            </span>
            <span className="font-mono tabular-nums">
              {chapter.durationLabel}
            </span>
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            Mẹo: Bấm vào từng đoạn văn để đánh dấu hoặc nhảy tới mốc thời gian
            tương ứng.
          </p>
        </header>

        <div
          className={`mt-8 space-y-4 ${
            fontFamily === "serif" ? "font-serif" : "font-sans"
          } ${SIZE_CLASSES[fontSize]}`}
        >
          {chapter.segments.map((segment) => {
            const isActive = activeSegmentId === segment.id;
            return (
              <button
                key={segment.id}
                type="button"
                onClick={() => setActiveSegmentId(segment.id)}
                className={`block w-full rounded-md border-l-2 px-4 py-3 text-left transition-colors ${
                  isActive
                    ? "border-lantern bg-lantern-soft/35 text-ink"
                    : "border-transparent text-ink-secondary hover:bg-page/70 hover:text-ink"
                }`}
              >
                <span>{segment.text}</span>
                {isActive && (
                  <span className="mt-1.5 block font-mono text-[11px] text-ink-muted tabular-nums">
                    Mốc audio: {formatSeconds(segment.startTime)} –{" "}
                    {formatSeconds(segment.endTime)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Điều hướng chương trước / chương sau */}
        <nav
          aria-label="Điều hướng chương"
          className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6"
        >
          {prevChapter ? (
            <Link
              href={`/doc/${story.slug}/${prevChapter.slug}`}
              className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
            >
              <ChevronLeft className="h-4 w-4 text-sage" aria-hidden="true" />
              <span>{prevChapter.title}</span>
            </Link>
          ) : (
            <span />
          )}

          {nextChapter ? (
            <Link
              href={`/doc/${story.slug}/${nextChapter.slug}`}
              className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-sage-soft px-4 text-xs font-semibold text-ink transition-colors hover:opacity-90"
            >
              <span>{nextChapter.title}</span>
              <ChevronRight className="h-4 w-4 text-sage" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href={`/truyen/${story.slug}`}
              className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink"
            >
              <span>Hoàn thành • Về trang truyện</span>
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
