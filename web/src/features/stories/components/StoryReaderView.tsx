"use client";

import { useEffect, useRef, useState } from "react";
import { StoryCover } from "./StoryCover";
import Link from "next/link";
import Lenis from "lenis";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Headphones,
  Lock,
  Moon,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAmbientStore } from "@/features/ambient";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { WicktaleLoader } from "@/features/layout";
import {
  getPlaybackTime,
  seekPlaybackTime,
  usePlayerStore,
} from "@/features/player";
import { loadAudioUrl } from "../utils/storyApi";
import { useChapterProgress } from "../hooks/useChapterProgress";
import type { ReadingProgress } from "../utils/readingApi";
import type { Story, StoryChapter } from "../types/story";
import { findActiveSegmentIndex, formatPlaybackTime } from "../utils/syncUtils";

interface StoryReaderViewProps {
  readonly story: Story;
  readonly chapter: StoryChapter;
  readonly initialProgress?: ReadingProgress | null;
}

type ReaderFont = "serif" | "sans";
type ReaderSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<ReaderSize, string> = {
  sm: "text-base leading-7",
  md: "text-lg leading-8",
  lg: "text-xl leading-9",
};

const SLEEP_CYCLE: readonly (number | null)[] = [null, 15, 30, 45];

export function StoryReaderView({
  story,
  chapter,
  initialProgress,
}: StoryReaderViewProps) {
  const { user, hasHydrated } = useAuthStore();
  const {
    currentTrack,
    isPlaying,
    mode,
    sleepTimerMinutes,
    selectTrack,
    togglePlay,
    setSleepTimerMinutes,
  } = usePlayerStore();
  const { isEnabled: isAmbientEnabled, toggleEnabled: toggleAmbient } =
    useAmbientStore();

  const [fontFamily, setFontFamily] = useState<ReaderFont>("serif");
  const [fontSize, setFontSize] = useState<ReaderSize>("md");
  const resume =
    initialProgress?.chapterNumber === chapter.number ? initialProgress : null;
  const resumeTime = Math.max(
    0,
    Math.min(chapter.durationSeconds, resume?.positionSeconds ?? 0),
  );
  const resumeSegment =
    chapter.segments.find((segment) => segment.id === resume?.segmentId) ??
    chapter.segments[findActiveSegmentIndex(chapter.segments, resumeTime)];
  const [activeSegmentId, setActiveSegmentId] = useState(
    resumeSegment?.id ?? "",
  );
  const {
    save,
    failed: progressFailed,
    isCompleted,
  } = useChapterProgress(story, chapter, initialProgress);
  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(false);

  const [audioStatus, setAudioStatus] = useState<"idle" | "loading" | "error">(
    "idle",
  );
  const audioRequest = useRef<AbortController | null>(null);
  const pendingStart = useRef(resumeTime);
  useEffect(() => () => audioRequest.current?.abort(), []);

  const lenisRef = useRef<Lenis | null>(null);
  const segmentRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastActiveIdRef = useRef(resumeSegment?.id ?? "");
  const scrollResumeId = useRef(
    resume && resumeTime < chapter.durationSeconds
      ? resumeSegment?.id
      : undefined,
  );
  const autoScrollPausedRef = useRef(false);

  const isSameTrack =
    currentTrack?.storyId === story.id &&
    currentTrack?.chapterSlug === chapter.slug;
  const isChapterPlaying = isSameTrack && isPlaying;
  const shouldSyncHighlight = isChapterPlaying && mode !== "read";

  useEffect(() => {
    autoScrollPausedRef.current = isAutoScrollPaused;
  }, [isAutoScrollPaused]);

  // Khởi tạo Lenis để tự cuộn mượt và dọn dẹp khi unmount
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const lenis = new Lenis({
      autoRaf: true,
      duration: prefersReducedMotion ? 0 : 0.85,
    });
    lenisRef.current = lenis;
    const resumedElement =
      scrollResumeId.current && segmentRefs.current[scrollResumeId.current];
    if (resumedElement)
      lenis.scrollTo(resumedElement, { offset: -160, immediate: true });

    const pauseAutoScroll = () => {
      if (!autoScrollPausedRef.current) {
        setIsAutoScrollPaused(true);
      }
    };

    window.addEventListener("wheel", pauseAutoScroll, { passive: true });
    window.addEventListener("touchmove", pauseAutoScroll, { passive: true });

    return () => {
      window.removeEventListener("wheel", pauseAutoScroll);
      window.removeEventListener("touchmove", pauseAutoScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Vòng rAF đồng bộ chữ bằng binary search, chỉ cập nhật khi đổi đoạn
  useEffect(() => {
    if (!shouldSyncHighlight) {
      return;
    }

    let rafId = 0;

    const syncFrame = () => {
      const time = getPlaybackTime();
      const idx = findActiveSegmentIndex(chapter.segments, time);
      const targetSegment = idx >= 0 ? chapter.segments[idx] : undefined;

      if (targetSegment && targetSegment.id !== lastActiveIdRef.current) {
        lastActiveIdRef.current = targetSegment.id;
        setActiveSegmentId(targetSegment.id);

        if (!autoScrollPausedRef.current) {
          const element = segmentRefs.current[targetSegment.id];
          if (element && lenisRef.current) {
            lenisRef.current.scrollTo(element, { offset: -160 });
          }
        }
      }

      rafId = window.requestAnimationFrame(syncFrame);
    };

    rafId = window.requestAnimationFrame(syncFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [chapter.segments, shouldSyncHighlight]);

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
            href={`/dang-nhap?next=${encodeURIComponent(`/doc/${story.slug}/${chapter.slug}`)}`}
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
    (item) => item.slug === chapter.slug,
  );
  const prevChapter =
    currentIndex > 0 ? story.chapters[currentIndex - 1] : undefined;
  const nextChapter =
    currentIndex >= 0 && currentIndex < story.chapters.length - 1
      ? story.chapters[currentIndex + 1]
      : undefined;

  const activeSegmentIndex = Math.max(
    0,
    chapter.segments.findIndex((segment) => segment.id === activeSegmentId),
  );
  const readingProgress =
    chapter.segments.length > 0
      ? Math.round(((activeSegmentIndex + 1) / chapter.segments.length) * 100)
      : 0;

  const makeTrack = () => ({
    storyId: story.id,
    title: story.title,
    chapterTitle: chapter.title,
    chapterSlug: chapter.slug,
    rightsLabel: story.rightsLabel,
    durationLabel: chapter.durationLabel,
    durationSeconds: chapter.durationSeconds,
    isSyntheticVoice: chapter.isSyntheticVoice,
  });

  const handleToggleAudio = async () => {
    setIsAutoScrollPaused(false);
    if (isSameTrack && isPlaying) {
      togglePlay();
      return;
    }

    const controller = new AbortController();
    audioRequest.current?.abort();
    audioRequest.current = controller;
    setAudioStatus("loading");
    try {
      const audioUrl = await loadAudioUrl(
        story.slug,
        chapter.slug,
        await getAccessToken(),
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (!audioUrl) {
        setAudioStatus("error");
        return;
      }
      const resumeTime = isSameTrack ? getPlaybackTime() : pendingStart.current;
      selectTrack({
        ...makeTrack(),
        audioUrl,
        startTime: resumeTime >= chapter.durationSeconds ? 0 : resumeTime,
      });
      setAudioStatus("idle");
    } catch {
      if (!controller.signal.aborted) setAudioStatus("error");
    }
  };

  const handleSelectSegment = (segmentId: string, startTime: number) => {
    lastActiveIdRef.current = segmentId;
    setActiveSegmentId(segmentId);
    pendingStart.current = startTime;
    save(startTime, segmentId);
    if (isSameTrack) seekPlaybackTime(startTime);
  };

  const handleResumeAutoScroll = () => {
    setIsAutoScrollPaused(false);
    const currentEl = segmentRefs.current[activeSegmentId];
    if (currentEl && lenisRef.current) {
      lenisRef.current.scrollTo(currentEl, { offset: -160 });
    }
  };

  const handleCycleSleepTimer = () => {
    const idx = SLEEP_CYCLE.indexOf(sleepTimerMinutes);
    const next = SLEEP_CYCLE[(idx + 1) % SLEEP_CYCLE.length] ?? null;
    setSleepTimerMinutes(next);
  };

  // Khi đang nghe, hai lề mờ dịu xuống để tập trung vào chữ
  const marginFocusClass = isChapterPlaying
    ? "opacity-35 hover:opacity-100 focus-within:opacity-100"
    : "opacity-95";

  return (
    <div className="mx-auto grid items-start gap-5 xl:grid-cols-[8.5rem_minmax(0,47.5rem)_11rem] xl:justify-center">
      {/* Lề trái: Mục lục mảnh & vạch tiến độ (ẩn trên màn hình hẹp) */}
      <aside
        aria-label="Mục lục chương"
        className={`hidden transition-opacity duration-300 xl:sticky xl:top-[calc(var(--header-height)+1.25rem)] xl:block ${marginFocusClass}`}
      >
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-muted">Mục lục</p>
            <div className="h-1 w-16 overflow-hidden rounded-pill bg-subtle">
              <div
                className="h-full rounded-pill bg-sage-track transition-[width] duration-300"
                style={{ width: `${readingProgress}%` }}
              />
            </div>
          </div>

          <nav aria-label="Chuyển nhanh chương">
            <ul className="space-y-1.5 border-l border-line pl-2.5">
              {story.chapters.map((item, index) => {
                const isCurrent = item.slug === chapter.slug;
                const isPassed = currentIndex > index;

                return (
                  <li key={item.id} className="group relative">
                    <Link
                      href={`/doc/${story.slug}/${item.slug}`}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`inline-flex min-h-[32px] max-w-full items-center gap-1.5 rounded-pill px-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                        isCurrent
                          ? "bg-sage-soft font-bold text-ink"
                          : "font-medium text-ink-muted hover:text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isCurrent
                            ? "bg-lantern"
                            : isPassed
                              ? "bg-sage-track"
                              : "bg-line-strong"
                        }`}
                      />
                      <span className="truncate">
                        {story.chapters.length === 1
                          ? item.title
                          : `Chương ${item.number}`}
                      </span>
                    </Link>

                    <span
                      role="tooltip"
                      className="pointer-events-none absolute top-1/2 left-full z-30 ml-2 w-48 -translate-y-1/2 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink opacity-0 shadow-[var(--shadow-soft)] transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      {item.title}
                    </span>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>

      {/* Ở giữa: Tờ sách (~760px) */}
      <div className="mx-auto w-full max-w-[47.5rem] rounded-lg border border-line bg-surface text-ink shadow-[var(--shadow-soft)] transition-colors duration-300">
        {/* Thanh công cụ đọc */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2 sm:px-5">
          <Link
            href={`/truyen/${story.slug}`}
            className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong sm:min-h-[36px]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            <span>Chi tiết truyện</span>
          </Link>

          <div className="flex flex-wrap items-center gap-1.5">
            {shouldSyncHighlight && isAutoScrollPaused && (
              <button
                type="button"
                onClick={handleResumeAutoScroll}
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-sage bg-sage-soft px-2.5 text-xs font-semibold text-ink sm:min-h-[34px]"
              >
                <Compass className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                <span>Bám giọng đọc</span>
              </button>
            )}

            <div
              role="group"
              aria-label="Chọn kiểu chữ"
              className="flex items-center gap-0.5 rounded-pill border border-line bg-page p-0.5"
            >
              <button
                type="button"
                onClick={() => setFontFamily("serif")}
                aria-pressed={fontFamily === "serif"}
                className={`min-h-[30px] rounded-pill px-2.5 text-xs font-medium ${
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
                className={`min-h-[30px] rounded-pill px-2.5 text-xs font-medium ${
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
              className="flex items-center gap-0.5 rounded-pill border border-line bg-page p-0.5"
            >
              {(["sm", "md", "lg"] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFontSize(size)}
                  aria-pressed={fontSize === size}
                  className={`min-h-[30px] rounded-pill px-2 text-xs font-semibold uppercase ${
                    fontSize === size
                      ? "bg-sage-soft text-ink"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {size === "sm" ? "A-" : size === "md" ? "A" : "A+"}
                </button>
              ))}
            </div>

            {chapter.hasAudio && (
              <button
                type="button"
                onClick={handleToggleAudio}
                disabled={audioStatus === "loading"}
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill bg-lantern px-3.5 text-xs font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover sm:min-h-[36px]"
              >
                {isChapterPlaying ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play
                    className="h-3.5 w-3.5 fill-current"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {audioStatus === "loading"
                    ? "Đang tải audio…"
                    : isChapterPlaying
                      ? "Đang nghe"
                      : "Nghe đồng bộ"}
                </span>
              </button>
            )}
            {audioStatus === "error" && (
              <p role="alert" className="text-sm text-error">
                Chưa thể phát audio. Vui lòng thử lại.
              </p>
            )}
            {progressFailed && (
              <p role="alert" className="text-sm text-error">
                Chưa thể đồng bộ tiến độ.
              </p>
            )}
            {story.chapters.at(-1)?.slug === chapter.slug && (
              <button
                type="button"
                disabled={isCompleted}
                onClick={() =>
                  save(
                    chapter.durationSeconds,
                    chapter.segments.at(-1)?.id ?? null,
                    true,
                  )
                }
                className="inline-flex min-h-[var(--touch-min)] cursor-pointer items-center rounded-pill border border-line bg-page px-3.5 text-xs font-semibold text-ink hover:bg-sage-soft disabled:cursor-default sm:min-h-[36px]"
              >
                {isCompleted ? "Đã hoàn thành" : "Đánh dấu đã đọc xong"}
              </button>
            )}
          </div>
        </div>

        {/* Vùng văn bản đọc căn giữa */}
        <article className="mx-auto max-w-[65ch] px-5 py-9 sm:px-8 sm:py-11">
          <header className="border-b border-line pb-6">
            <p className="text-xs font-semibold tracking-wide text-sage uppercase">
              {story.title}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {chapter.title}
            </h1>
            {chapter.hasAudio && (
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Headphones
                    className="h-3.5 w-3.5 text-sage"
                    aria-hidden="true"
                  />
                  <span>
                    {chapter.isSyntheticVoice ? "Giọng tổng hợp" : "Giọng thu"}{" "}
                    • {chapter.voice}
                  </span>
                </span>
                <span className="font-mono tabular-nums">
                  {chapter.durationLabel}
                </span>
              </div>
            )}
            <p className="mt-3 text-xs text-ink-muted">
              Mẹo: Bấm vào từng đoạn văn để tua audio tới mốc thời gian tương
              ứng.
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
                  ref={(el) => {
                    segmentRefs.current[segment.id] = el;
                  }}
                  type="button"
                  onClick={() =>
                    handleSelectSegment(segment.id, segment.startTime)
                  }
                  className={`block w-full rounded-md border-l-2 px-4 py-3 text-left transition-colors ${
                    isActive
                      ? "border-lantern bg-lantern-soft/35 text-ink"
                      : "border-transparent text-ink-secondary hover:bg-page/70 hover:text-ink"
                  }`}
                >
                  <span>{segment.text}</span>
                  {isActive && (
                    <span className="mt-1.5 block font-mono text-[11px] text-ink-muted tabular-nums">
                      Mốc audio: {formatPlaybackTime(segment.startTime)} –{" "}
                      {formatPlaybackTime(segment.endTime)}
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
                <ChevronRight
                  className="h-4 w-4 text-sage"
                  aria-hidden="true"
                />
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

      {/* Lề phải: Khung tranh nhỏ theo cảnh truyện & nút âm thanh nền */}
      <aside
        aria-label="Cảnh truyện và âm thanh nền"
        className={`hidden transition-opacity duration-300 xl:sticky xl:top-[calc(var(--header-height)+1.25rem)] xl:block ${marginFocusClass}`}
      >
        <div className="space-y-2.5 rounded-lg border border-line bg-surface/85 p-2.5 shadow-[var(--shadow-soft)]">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md border border-line bg-sage-soft">
            <StoryCover
              slug={story.slug}
              src={story.coverUrl}
              alt={`Khung cảnh truyện ${story.title}`}
              fill
              sizes="156px"
              className="object-cover"
            />
          </div>

          <div className="space-y-0.5 px-0.5">
            <p className="truncate text-xs font-bold text-ink">{story.title}</p>
            <p className="text-[11px] text-ink-secondary">{story.genreLabel}</p>
          </div>

          <button
            type="button"
            onClick={toggleAmbient}
            aria-pressed={isAmbientEnabled}
            className={`flex min-h-[var(--touch-min)] w-full items-center justify-center gap-1.5 rounded-pill border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:min-h-[36px] ${
              isAmbientEnabled
                ? "border-sage bg-sage-soft text-ink"
                : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
            }`}
          >
            {isAmbientEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isAmbientEnabled ? "Đang bật nền" : "Âm thanh nền"}</span>
          </button>

          <button
            type="button"
            onClick={handleCycleSleepTimer}
            aria-pressed={sleepTimerMinutes !== null}
            className={`flex min-h-[var(--touch-min)] w-full items-center justify-center gap-1.5 rounded-pill border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:min-h-[36px] ${
              sleepTimerMinutes !== null
                ? "border-lantern bg-lantern-soft/45 text-ink"
                : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
            }`}
          >
            <Moon className="h-3.5 w-3.5 text-lantern" aria-hidden="true" />
            <span>
              {sleepTimerMinutes !== null
                ? `Hẹn giờ: ${sleepTimerMinutes}p`
                : "Hẹn giờ ngủ"}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
