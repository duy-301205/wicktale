"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Headphones,
  List,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  Type,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAmbientStore } from "@/features/ambient";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { SiteThemeSwitcher, WicktaleLoader } from "@/features/layout";
import {
  getPlaybackTime,
  seekPlaybackTime,
  usePlayerStore,
} from "@/features/player";
import { loadAudioUrl } from "../utils/storyApi";
import { useChapterProgress } from "../hooks/useChapterProgress";
import type { ReadingProgress } from "../utils/readingApi";
import type { Story, StoryChapter } from "../types/story";
import {
  findSpreadForSegment,
  paginateBookSegments,
} from "../utils/bookPagination";
import { findActiveSegmentIndex, formatPlaybackTime } from "../utils/syncUtils";
import { CornerLeaf, OpenBookSpread } from "./OpenBookSpread";

interface StoryReaderViewProps {
  readonly story: Story;
  readonly chapter: StoryChapter;
  readonly initialProgress?: ReadingProgress | null;
}

type ReaderFont = "serif" | "sans";
type ReaderSize = "sm" | "md" | "lg";
type ReaderViewMode = "book" | "scroll";

const SIZE_CLASSES: Record<ReaderSize, string> = {
  sm: "text-[15px] leading-6",
  md: "text-base leading-7",
  lg: "text-lg leading-8",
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
  const [viewMode, setViewMode] = useState<ReaderViewMode>("book");
  const [tocOpen, setTocOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isBarHidden, setIsBarHidden] = useState(false);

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
  const settingsRef = useRef<HTMLDivElement | null>(null);

  const pages = useMemo(
    () => paginateBookSegments(chapter.segments, fontSize),
    [chapter.segments, fontSize],
  );
  const [spreadIndex, setSpreadIndex] = useState(() =>
    resumeSegment
      ? findSpreadForSegment(
          paginateBookSegments(chapter.segments, "md"),
          resumeSegment.id,
        )
      : 0,
  );

  const isSameTrack =
    currentTrack?.storyId === story.id &&
    currentTrack?.chapterSlug === chapter.slug;
  const isChapterPlaying = isSameTrack && isPlaying;
  const shouldSyncHighlight = isChapterPlaying && mode !== "read";

  useEffect(() => {
    autoScrollPausedRef.current = isAutoScrollPaused;
  }, [isAutoScrollPaused]);

  // Đóng popover Aa khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSettingsOpen(false);
        setTocOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Phím mũi tên lật trang trong chế độ Sách mở
  useEffect(() => {
    if (viewMode !== "book") return;
    const totalSpreads = Math.max(1, Math.ceil(pages.length / 2));
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        setSpreadIndex((prev) => Math.max(0, prev - 1));
      } else if (event.key === "ArrowRight") {
        setSpreadIndex((prev) => Math.min(totalSpreads - 1, prev + 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pages.length, viewMode]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsBarHidden(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Khởi tạo Lenis khi ở chế độ cuộn dọc
  useEffect(() => {
    if (viewMode !== "scroll") return;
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
      lenis.scrollTo(resumedElement, { offset: -120, immediate: true });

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
  }, [viewMode]);

  // Vòng rAF đồng bộ chữ bằng binary search, tự lật trang hoặc tự cuộn theo chế độ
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

        if (viewMode === "book") {
          setSpreadIndex(findSpreadForSegment(pages, targetSegment.id));
        } else if (!autoScrollPausedRef.current) {
          const element = segmentRefs.current[targetSegment.id];
          if (element && lenisRef.current) {
            lenisRef.current.scrollTo(element, { offset: -120 });
          }
        }
      }

      rafId = window.requestAnimationFrame(syncFrame);
    };

    rafId = window.requestAnimationFrame(syncFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [chapter.segments, pages, shouldSyncHighlight, viewMode]);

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
      const resumeTimeSec = isSameTrack
        ? getPlaybackTime()
        : pendingStart.current;
      selectTrack({
        ...makeTrack(),
        audioUrl,
        startTime:
          resumeTimeSec >= chapter.durationSeconds ? 0 : resumeTimeSec,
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
      lenisRef.current.scrollTo(currentEl, { offset: -120 });
    }
  };

  const handleCycleSleepTimer = () => {
    const idx = SLEEP_CYCLE.indexOf(sleepTimerMinutes);
    const next = SLEEP_CYCLE[(idx + 1) % SLEEP_CYCLE.length] ?? null;
    setSleepTimerMinutes(next);
  };

  const handleToggleFullscreen = async () => {
    if (isBarHidden) {
      setIsBarHidden(false);
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // Bỏ qua nếu trình duyệt không cho phép thoát tự động
        }
      }
      return;
    }
    setIsBarHidden(true);
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Vẫn giữ chế độ ẩn thanh công cụ nếu trình duyệt chặn fullscreen
    }
  };

  const fontClass = fontFamily === "serif" ? "font-serif" : "font-sans";
  const sizeClass = SIZE_CLASSES[fontSize];

  return (
    <div className="space-y-4">
      {/* Thanh điều khiển đọc gọn (ẩn được để mở rộng tối đa không gian đọc) */}
      {isBarHidden ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-glass px-3.5 text-xs font-semibold text-ink shadow-[var(--shadow-soft)] backdrop-blur-md hover:border-line-strong"
          >
            <Minimize2 className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            <span>Thoát toàn màn hình</span>
          </button>
        </div>
      ) : (
        <header className="sticky top-2 z-30 flex flex-wrap items-center justify-between gap-2 rounded-pill border border-line bg-glass px-3 py-1.5 shadow-[var(--shadow-soft)] backdrop-blur-md sm:px-4">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/truyen/${story.slug}`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              <span className="hidden sm:inline">Chi tiết</span>
            </Link>

            <button
              type="button"
              onClick={() => setTocOpen(true)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
            >
              <List className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              <span>Mục lục</span>
            </button>
          </div>

          <p className="hidden min-w-0 truncate px-2 font-serif text-sm font-bold text-ink xl:block">
            {story.title}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {viewMode === "scroll" &&
              shouldSyncHighlight &&
              isAutoScrollPaused && (
                <button
                  type="button"
                  onClick={handleResumeAutoScroll}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border border-sage bg-sage-soft px-3 text-xs font-semibold text-ink"
                >
                  <Compass
                    className="h-3.5 w-3.5 text-sage"
                    aria-hidden="true"
                  />
                  <span>Bám giọng đọc</span>
                </button>
              )}

            {chapter.hasAudio && (
              <button
                type="button"
                onClick={handleToggleAudio}
                disabled={audioStatus === "loading"}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border border-line-strong/35 bg-lantern px-3.5 text-xs font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover"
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
                    ? "Đang tải…"
                    : isChapterPlaying
                      ? "Đang nghe"
                      : "Nghe"}
                </span>
              </button>
            )}

            {/* Chế độ Sách mở / Cuộn dọc tách riêng trên thanh công cụ */}
            <div
              role="group"
              aria-label="Chế độ trang"
              className="hidden items-center gap-0.5 rounded-pill border border-line bg-surface p-0.5 sm:flex"
            >
              <button
                type="button"
                onClick={() => setViewMode("book")}
                aria-pressed={viewMode === "book"}
                className={`min-h-[30px] cursor-pointer rounded-pill px-2.5 text-xs font-semibold ${
                  viewMode === "book"
                    ? "bg-sage-soft text-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Sách mở
              </button>
              <button
                type="button"
                onClick={() => setViewMode("scroll")}
                aria-pressed={viewMode === "scroll"}
                className={`min-h-[30px] cursor-pointer rounded-pill px-2.5 text-xs font-semibold ${
                  viewMode === "scroll"
                    ? "bg-sage-soft text-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Cuộn dọc
              </button>
            </div>

            {/* Menu cài đặt chữ Aa (chỉ kiểu chữ & cỡ chữ) */}
            <div ref={settingsRef} className="relative">
              <button
                type="button"
                onClick={() => setSettingsOpen((prev) => !prev)}
                aria-expanded={settingsOpen}
                aria-label="Cài đặt kiểu chữ và cỡ chữ"
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-xs font-bold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
              >
                <Type className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                <span>Aa</span>
              </button>

              {settingsOpen && (
                <div className="absolute right-0 z-50 mt-2 w-60 space-y-3 rounded-lg border border-line bg-surface p-3.5 shadow-[var(--shadow-float)]">
                  <div className="space-y-1.5 sm:hidden">
                    <p className="text-[11px] font-bold tracking-wide text-ink-secondary uppercase">
                      Chế độ trang
                    </p>
                    <div className="grid grid-cols-2 gap-1 rounded-pill border border-line bg-page p-1">
                      <button
                        type="button"
                        onClick={() => setViewMode("book")}
                        className={`min-h-[32px] cursor-pointer rounded-pill text-xs font-semibold ${
                          viewMode === "book"
                            ? "bg-sage-soft text-ink"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        Sách mở
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("scroll")}
                        className={`min-h-[32px] cursor-pointer rounded-pill text-xs font-semibold ${
                          viewMode === "scroll"
                            ? "bg-sage-soft text-ink"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        Cuộn dọc
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold tracking-wide text-ink-secondary uppercase">
                      Kiểu chữ
                    </p>
                    <div className="grid grid-cols-2 gap-1 rounded-pill border border-line bg-page p-1">
                      <button
                        type="button"
                        onClick={() => setFontFamily("serif")}
                        className={`min-h-[32px] cursor-pointer rounded-pill text-xs font-semibold ${
                          fontFamily === "serif"
                            ? "bg-sage-soft text-ink"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        Có chân
                      </button>
                      <button
                        type="button"
                        onClick={() => setFontFamily("sans")}
                        className={`min-h-[32px] cursor-pointer rounded-pill text-xs font-semibold ${
                          fontFamily === "sans"
                            ? "bg-sage-soft text-ink"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        Hiện đại
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold tracking-wide text-ink-secondary uppercase">
                      Cỡ chữ
                    </p>
                    <div className="grid grid-cols-3 gap-1 rounded-pill border border-line bg-page p-1">
                      {(["sm", "md", "lg"] as const).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setFontSize(size)}
                          className={`min-h-[32px] cursor-pointer rounded-pill text-xs font-semibold uppercase ${
                            fontSize === size
                              ? "bg-sage-soft text-ink"
                              : "text-ink-secondary hover:text-ink"
                          }`}
                        >
                          {size === "sm" ? "A-" : size === "md" ? "A" : "A+"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Âm thanh nền tách riêng trên thanh */}
            <button
              type="button"
              onClick={toggleAmbient}
              aria-pressed={isAmbientEnabled}
              aria-label={
                isAmbientEnabled ? "Tắt âm thanh nền" : "Bật âm thanh nền"
              }
              title="Âm thanh nền"
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border px-3 text-xs font-semibold transition-colors ${
                isAmbientEnabled
                  ? "border-sage bg-sage-soft text-ink"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              {isAmbientEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden lg:inline">
                {isAmbientEnabled ? "Đang bật nền" : "Âm nền"}
              </span>
            </button>

            {/* Hẹn giờ ngủ tách riêng trên thanh */}
            <button
              type="button"
              onClick={handleCycleSleepTimer}
              aria-pressed={sleepTimerMinutes !== null}
              aria-label="Hẹn giờ ngủ"
              title="Hẹn giờ ngủ"
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-pill border px-3 text-xs font-semibold transition-colors ${
                sleepTimerMinutes !== null
                  ? "border-lantern bg-lantern-soft/45 text-ink"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              <Moon className="h-3.5 w-3.5 text-lantern" aria-hidden="true" />
              <span className="hidden md:inline">
                {sleepTimerMinutes !== null
                  ? `${sleepTimerMinutes}p`
                  : "Hẹn giờ"}
              </span>
            </button>

            {/* Đổi màu nền tách riêng trên thanh */}
            <SiteThemeSwitcher compact />

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              aria-label="Đọc toàn màn hình"
              title="Đọc toàn màn hình"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-pill border border-line bg-surface text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      {(audioStatus === "error" || progressFailed) && (
        <div className="mx-auto max-w-xl text-center text-xs text-error">
          {audioStatus === "error" && (
            <p role="alert">Chưa thể phát audio. Vui lòng thử lại.</p>
          )}
          {progressFailed && (
            <p role="alert">Chưa thể đồng bộ tiến độ.</p>
          )}
        </div>
      )}

      {/* Nội dung chính: Sách mở 2 trang hoặc Cuộn dọc */}
      {viewMode === "book" ? (
        <OpenBookSpread
          story={story}
          chapter={chapter}
          pages={pages}
          spreadIndex={spreadIndex}
          activeSegmentId={activeSegmentId}
          fontClass={fontClass}
          sizeClass={sizeClass}
          isCompleted={isCompleted}
          isFullscreen={isBarHidden}
          prevChapter={prevChapter}
          nextChapter={nextChapter}
          onChangeSpread={setSpreadIndex}
          onSelectSegment={handleSelectSegment}
          onMarkCompleted={() =>
            save(
              chapter.durationSeconds,
              chapter.segments.at(-1)?.id ?? null,
              true,
            )
          }
        />
      ) : (
        <div className="relative mx-auto w-full max-w-[49.5rem] rounded-xl border-4 border-sage/55 bg-sage/20 p-1.5 shadow-[var(--shadow-float)] sm:p-2">
          {/* Dải ruy-băng đánh dấu trang */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 right-10 z-20 h-10 w-5 bg-sage shadow-xs"
            style={{
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)",
            }}
          />

          <div className="rounded-lg border border-line bg-surface text-ink">
            <article className="mx-auto max-w-[65ch] px-5 py-8 sm:px-8 sm:py-10">
            <header className="border-b border-line pb-6">
              <p className="text-xs font-semibold tracking-wide text-sage uppercase">
                {story.title}
              </p>
              <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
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
                      {chapter.isSyntheticVoice
                        ? "Giọng tổng hợp"
                        : "Giọng thu"}{" "}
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

            <div className={`mt-8 space-y-4 ${fontClass} ${sizeClass}`}>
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

            <nav
              aria-label="Điều hướng chương"
              className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6"
            >
              {prevChapter ? (
                <Link
                  href={`/doc/${story.slug}/${prevChapter.slug}`}
                  className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong"
                >
                  <ChevronLeft
                    className="h-4 w-4 text-sage"
                    aria-hidden="true"
                  />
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

            <div className="flex items-center justify-between pt-6">
              <CornerLeaf />
              <CornerLeaf flip />
            </div>
          </article>
          </div>
        </div>
      )}

      {/* Ngăn kéo Mục lục chương */}
      {tocOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mục lục chương"
        >
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
            onClick={() => setTocOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-line bg-surface p-5 shadow-[var(--shadow-float)]">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <p className="font-serif text-base font-bold text-ink">
                  {story.title}
                </p>
                <p className="text-xs text-ink-secondary">
                  Tiến độ đọc chương: {readingProgress}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTocOpen(false)}
                aria-label="Đóng mục lục"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-page text-ink hover:bg-sage-soft"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Danh sách chương"
              className="mt-4 flex-1 overflow-y-auto pr-1"
            >
              <ul className="space-y-1.5">
                {story.chapters.map((item, index) => {
                  const isCurrent = item.slug === chapter.slug;
                  const isPassed = currentIndex > index;
                  return (
                    <li key={item.id}>
                      <Link
                        href={`/doc/${story.slug}/${item.slug}`}
                        onClick={() => setTocOpen(false)}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`flex min-h-[40px] items-center gap-2.5 rounded-md px-3 py-2 text-xs transition-colors ${
                          isCurrent
                            ? "bg-sage-soft font-bold text-ink"
                            : "font-medium text-ink-secondary hover:bg-page hover:text-ink"
                        }`}
                      >
                        <BookOpen
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isCurrent
                              ? "text-lantern-hover"
                              : isPassed
                                ? "text-sage"
                                : "text-ink-muted"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}
