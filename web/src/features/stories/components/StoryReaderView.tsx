"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Compass,
  Headphones,
  List,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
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
import { loadAudioUrl, prefetchChapter } from "../utils/storyApi";
import { useChapterProgress } from "../hooks/useChapterProgress";
import type { ReadingProgress } from "../utils/readingApi";
import type { Story, StoryChapter, SyncSegment } from "../types/story";
import { findActiveSegmentIndex } from "../utils/syncUtils";
import { ReaderAudioBar } from "./ReaderAudioBar";
import {
  CandleMark,
  ChapterOrnament,
  HangingLanternDecor,
  MarginLeavesDecor,
  PaperCornerFlower,
  RibbonBookmark,
} from "./StationeryDecor";

interface StoryReaderViewProps {
  readonly story: Story;
  readonly chapter: StoryChapter;
  readonly initialProgress?: ReadingProgress | null;
}

type ReaderFont = "serif" | "sans";
type ReaderSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<ReaderSize, string> = {
  sm: "text-[15px] leading-7",
  md: "text-[17px] leading-8",
  lg: "text-[19px] leading-9",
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
  const [tocOpen, setTocOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAudioBarHidden, setIsAudioBarHidden] = useState(false);

  const resume =
    initialProgress?.chapterNumber === chapter.number ? initialProgress : null;
  const resumeTime = Math.max(
    0,
    Math.min(chapter.durationSeconds, resume?.positionSeconds ?? 0),
  );
  const resumeSegment = resume
    ? (chapter.segments.find((segment) => segment.id === resume.segmentId) ??
      chapter.segments[findActiveSegmentIndex(chapter.segments, resumeTime)])
    : undefined;
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(
    null,
  );
  const activeSegmentId = selectedSegmentId ?? resumeSegment?.id ?? "";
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
  const hasAppliedInitialProgressRef = useRef(false);
  const ignoreScrollUntilRef = useRef(0);
  const autoScrollPausedRef = useRef(false);
  const settingsRef = useRef<HTMLDivElement | null>(null);

  // Đặt lại cờ khi rời trang (kể cả khi Next.js giữ component bằng Activity)
  useEffect(() => {
    return () => {
      hasAppliedInitialProgressRef.current = false;
    };
  }, []);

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

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  // Tạm dừng Lenis và khóa cuộn nền khi mở ngăn kéo Mục lục
  useEffect(() => {
    const lenis = lenisRef.current;
    if (tocOpen) {
      lenis?.stop();
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
        lenisRef.current?.start();
      };
    }
    lenis?.start();
    return undefined;
  }, [tocOpen]);

  // Khởi tạo Lenis để cuộn mượt theo giọng đọc
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const lenis = new Lenis({
      autoRaf: true,
      duration: prefersReducedMotion ? 0 : 0.85,
    });
    lenisRef.current = lenis;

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

  const isLoggedIn = Boolean(user);

  // Khôi phục và cuộn tới đoạn đang đọc khi initialProgress sẵn sàng (kể cả khi mở từ cache)
  useEffect(() => {
    if (!hasHydrated || !isLoggedIn || hasAppliedInitialProgressRef.current) {
      return;
    }
    if (!initialProgress || initialProgress.chapterNumber !== chapter.number) {
      return;
    }

    const targetTime = Math.max(
      0,
      Math.min(chapter.durationSeconds, initialProgress.positionSeconds ?? 0),
    );
    const targetSegment =
      chapter.segments.find(
        (segment) => segment.id === initialProgress.segmentId,
      ) ??
      chapter.segments[findActiveSegmentIndex(chapter.segments, targetTime)];

    if (!targetSegment) return;
    lastActiveIdRef.current = targetSegment.id;
    pendingStart.current = targetTime;

    let rafId = 0;
    let stableSince = 0;
    const startedAt = performance.now();
    const userEvents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

    const stop = () => {
      window.cancelAnimationFrame(rafId);
      userEvents.forEach((name) => window.removeEventListener(name, finish));
    };

    // Xong việc hoặc người dùng tự thao tác thì dừng kéo trang
    const finish = () => {
      hasAppliedInitialProgressRef.current = true;
      stop();
    };

    const tick = (now: number) => {
      const element = segmentRefs.current[targetSegment.id];
      if (element && element.getClientRects().length > 0) {
        const maxTop = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const top = Math.max(
          0,
          Math.min(
            maxTop,
            element.getBoundingClientRect().top + window.scrollY - 120,
          ),
        );
        if (Math.abs(window.scrollY - top) > 2) {
          stableSince = 0;
          ignoreScrollUntilRef.current = Date.now() + 450;
          window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
          lenisRef.current?.resize();
        } else if (!stableSince) {
          stableSince = now;
        } else if (now - stableSince > 500) {
          finish();
          return;
        }
      }
      if (now - startedAt < 3000) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    userEvents.forEach((name) =>
      window.addEventListener(name, finish, { passive: true }),
    );
    rafId = window.requestAnimationFrame(tick);

    return stop;
  }, [
    chapter.durationSeconds,
    chapter.number,
    chapter.segments,
    hasHydrated,
    initialProgress,
    isLoggedIn,
  ]);

  // Vòng rAF đồng bộ câu/đoạn đang đọc bằng binary search và tự cuộn mượt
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
        setSelectedSegmentId(targetSegment.id);

        if (!autoScrollPausedRef.current) {
          const element = segmentRefs.current[targetSegment.id];
          if (element && lenisRef.current) {
            lenisRef.current.scrollTo(element, { offset: -140 });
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

  const currentIndex = story.chapters.findIndex(
    (item) => item.slug === chapter.slug,
  );
  const prevChapter =
    currentIndex > 0 ? story.chapters[currentIndex - 1] : undefined;
  const nextChapter =
    currentIndex >= 0 && currentIndex < story.chapters.length - 1
      ? story.chapters[currentIndex + 1]
      : undefined;

  // Tải trước ngầm chương tiếp theo để bấm chuyển chương nhảy sang ngay
  useEffect(() => {
    if (!user || !nextChapter) return;
    const controller = new AbortController();
    void getAccessToken()
      .then((token) =>
        prefetchChapter(story.slug, nextChapter.slug, token, controller.signal),
      )
      .catch(() => {});
    return () => controller.abort();
  }, [nextChapter, story.slug, user]);

  // Tự động lưu tiến trình đọc theo vị trí cuộn chuột khi không phát audio
  useEffect(() => {
    if (!user || isChapterPlaying || chapter.segments.length === 0) {
      return;
    }

    let timerId = 0;
    let pending: SyncSegment | null = null;

    const findVisibleSegment = () => {
      const focusY = window.innerHeight * 0.4;
      let candidate: SyncSegment | null = null;
      for (const segment of chapter.segments) {
        const el = segmentRefs.current[segment.id];
        if (!el) continue;
        if (candidate && el.getBoundingClientRect().top > focusY) break;
        candidate = segment;
      }
      return candidate;
    };

    const flushScrollProgress = () => {
      const target = pending;
      if (!target) return;
      pending = null;
      const activeAudioTime = isSameTrack
        ? getPlaybackTime()
        : pendingStart.current;
      const nextTime =
        target.startTime > 0 ? target.startTime : activeAudioTime;
      pendingStart.current = nextTime;
      save(nextTime, target.id);
    };

    const onScroll = () => {
      if (Date.now() < ignoreScrollUntilRef.current) return;
      pending = findVisibleSegment() ?? pending;
      window.clearTimeout(timerId);
      timerId = window.setTimeout(flushScrollProgress, 900);
    };

    const onPageHide = () => {
      flushScrollProgress();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.clearTimeout(timerId);
      flushScrollProgress();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [chapter.segments, isChapterPlaying, isSameTrack, save, user]);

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
    storySlug: story.slug,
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
    setSelectedSegmentId(segmentId);
    pendingStart.current = startTime;
    save(startTime, segmentId);
    if (isSameTrack) seekPlaybackTime(startTime);
  };

  const handleResumeAutoScroll = () => {
    setIsAutoScrollPaused(false);
    const currentEl = segmentRefs.current[activeSegmentId];
    if (currentEl && lenisRef.current) {
      lenisRef.current.scrollTo(currentEl, { offset: -140 });
    }
  };

  const handleCycleSleepTimer = () => {
    const idx = SLEEP_CYCLE.indexOf(sleepTimerMinutes);
    const next = SLEEP_CYCLE[(idx + 1) % SLEEP_CYCLE.length] ?? null;
    setSleepTimerMinutes(next);
  };

  const handleToggleFullscreen = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Bỏ qua nếu trình duyệt chặn thoát tự động
      }
      return;
    }
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ fullscreen
    }
  };

  const fontClass = fontFamily === "serif" ? "font-serif" : "font-sans";
  const sizeClass = SIZE_CLASSES[fontSize];

  return (
    <div className="relative pb-4">
      {/* Họa tiết đèn lồng & lá thảo mộc ở lề trang trên màn hình lớn */}
      <HangingLanternDecor />
      <MarginLeavesDecor />

      {/* Thanh tiêu đề nổi gọn nhẹ phong cách giấy viết thư cổ điển */}
      <header className="sticky top-2 z-30 mx-auto mb-5 flex h-12 max-w-[68rem] items-center justify-between gap-2 rounded-pill border border-line bg-glass px-2.5 shadow-[var(--shadow-soft)] backdrop-blur-md sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <Link
            href={`/truyen/${story.slug}`}
            aria-label="Quay lại chi tiết truyện"
            title="Quay lại chi tiết truyện"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </Link>

          <Link
            href="/"
            className="flex shrink-0 items-center gap-1.5 rounded-pill px-1 py-0.5 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
          >
            <CandleMark />
            <span className="font-serif text-base font-bold tracking-tight text-ink sm:text-lg">
              Wicktale
            </span>
          </Link>

          <span aria-hidden="true" className="h-4 w-px shrink-0 bg-line" />

          <p className="min-w-0 truncate font-serif text-sm font-medium text-ink sm:text-base">
            {story.title}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {shouldSyncHighlight && isAutoScrollPaused && (
            <button
              type="button"
              onClick={handleResumeAutoScroll}
              className="hidden cursor-pointer items-center gap-1 rounded-pill border border-sage bg-sage-soft px-2.5 py-1 text-xs font-semibold text-ink sm:inline-flex"
            >
              <Compass className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              <span>Bám giọng đọc</span>
            </button>
          )}

          {/* Nút cài đặt kiểu chữ & cỡ chữ (Aa) */}
          <div ref={settingsRef} className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              aria-label="Cài đặt kiểu chữ và cỡ chữ"
              title="Kiểu chữ và cỡ chữ"
              className="inline-flex h-9 min-w-[38px] cursor-pointer items-center justify-center rounded-pill px-2 font-serif text-sm font-semibold text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              Aa
            </button>

            {settingsOpen && (
              <div className="absolute right-0 z-50 mt-2 w-56 space-y-3 rounded-xl border border-line bg-surface p-3.5 shadow-[var(--shadow-float)]">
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

          {/* Đổi màu nền */}
          <SiteThemeSwitcher compact />

          {/* Hẹn giờ ngủ */}
          <button
            type="button"
            onClick={handleCycleSleepTimer}
            aria-pressed={sleepTimerMinutes !== null}
            aria-label="Hẹn giờ ngủ"
            title={
              sleepTimerMinutes !== null
                ? `Hẹn giờ ngủ: ${sleepTimerMinutes} phút`
                : "Hẹn giờ ngủ"
            }
            className={`inline-flex h-9 cursor-pointer items-center gap-1 rounded-pill px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
              sleepTimerMinutes !== null
                ? "bg-lantern-soft/55 text-ink"
                : "text-ink-secondary hover:bg-subtle hover:text-ink"
            }`}
          >
            <Moon className="h-4 w-4 text-lantern" aria-hidden="true" />
            {sleepTimerMinutes !== null && (
              <span className="tabular-nums">{sleepTimerMinutes}p</span>
            )}
          </button>

          {/* Toàn màn hình */}
          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
            title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
            className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:inline-flex"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <span aria-hidden="true" className="h-4 w-px bg-line" />

          {/* Nút bật/tắt âm thanh nền trên header */}
          <button
            type="button"
            onClick={toggleAmbient}
            aria-pressed={isAmbientEnabled}
            aria-label={
              isAmbientEnabled ? "Tắt âm thanh nền" : "Bật âm thanh nền"
            }
            title={isAmbientEnabled ? "Đang bật âm nền" : "Bật âm thanh nền"}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
              isAmbientEnabled
                ? "bg-sage-soft text-sage"
                : "text-ink-secondary hover:bg-subtle hover:text-ink"
            }`}
          >
            <CloudRain className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <span aria-hidden="true" className="h-4 w-px bg-line" />

          {/* Nút mở Mục lục chương */}
          <button
            type="button"
            onClick={() => setTocOpen(true)}
            aria-label="Mở mục lục chương"
            title="Mục lục"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
          >
            <List className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {(audioStatus === "error" || progressFailed) && (
        <div className="mx-auto mb-3 max-w-xl text-center text-xs text-error">
          {audioStatus === "error" && (
            <p role="alert">Chưa thể phát audio. Vui lòng thử lại.</p>
          )}
          {progressFailed && (
            <p role="alert">Chưa thể đồng bộ tiến độ.</p>
          )}
        </div>
      )}

      {/* Tờ giấy viết thư cổ điển ở trung tâm */}
      <div className="relative z-10 mx-auto w-full max-w-[46rem]">
        <div className="relative rounded-2xl border border-line-strong/60 bg-surface p-1.5 shadow-[var(--shadow-float)] sm:p-2.5">
          {/* Dải ruy-băng đánh dấu trang góc trên phải */}
          <div className="pointer-events-none absolute -top-1 right-6 z-20 sm:right-10">
            <RibbonBookmark />
          </div>

          {/* Khung giấy viết thư bên trong */}
          <article className="relative rounded-xl border border-line/80 bg-surface px-5 pt-7 pb-10 text-ink sm:px-12 sm:pt-10 sm:pb-12">
            {/* Nhành hoa ép khô góc trên trái */}
            <div className="pointer-events-none absolute top-2 left-2 sm:top-3 sm:left-3">
              <PaperCornerFlower />
            </div>

            {/* Tiêu đề chương căn giữa theo bố cục giấy viết thư */}
            <header className="relative mx-auto max-w-lg pt-3 text-center sm:pt-2">
              <div className="flex items-center justify-center gap-3 text-xs font-medium tracking-wider text-ink-secondary sm:text-sm">
                <span aria-hidden="true" className="h-px w-8 bg-sage/50 sm:w-10" />
                <span>Chương {chapter.number}</span>
                <span aria-hidden="true" className="h-px w-8 bg-sage/50 sm:w-10" />
              </div>

              <h1 className="mt-2.5 font-serif text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                {chapter.title}
              </h1>

              <div className="mt-3">
                <ChapterOrnament />
              </div>
            </header>

            {/* Nội dung văn bản truyện: bấm vào từng đoạn để tua audio tới đoạn đó */}
            <div
              className={`mx-auto mt-7 max-w-[60ch] space-y-3.5 sm:mt-9 sm:space-y-4 ${fontClass} ${sizeClass}`}
            >
              {chapter.segments.map((segment) => {
                const isActive =
                  shouldSyncHighlight && activeSegmentId === segment.id;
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
                    className={`block w-full cursor-pointer rounded-md text-left transition-colors ${
                      isActive
                        ? "-mx-2.5 bg-[var(--bg-reading-highlight)] px-2.5 py-1.5 text-ink"
                        : "text-ink/90 hover:bg-page/70 hover:text-ink"
                    }`}
                  >
                    <span>{segment.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Điều hướng chương trước / chương sau ở cuối trang giấy */}
            <nav
              aria-label="Điều hướng chương"
              className="mx-auto mt-10 flex max-w-[60ch] flex-wrap items-center justify-between gap-3 border-t border-line pt-6"
            >
              {prevChapter ? (
                <Link
                  href={`/doc/${story.slug}/${prevChapter.slug}`}
                  className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
                >
                  <ChevronLeft
                    className="h-4 w-4 text-sage"
                    aria-hidden="true"
                  />
                  <span className="max-w-[11rem] truncate">
                    {prevChapter.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}

              <div className="flex flex-wrap items-center gap-2">
                {!isCompleted && (
                  <button
                    type="button"
                    onClick={() =>
                      save(
                        chapter.durationSeconds,
                        chapter.segments.at(-1)?.id ?? null,
                        true,
                      )
                    }
                    className="inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-page px-3.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                  >
                    <Check className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                    <span>Đánh dấu xong</span>
                  </button>
                )}

                {nextChapter ? (
                  <Link
                    href={`/doc/${story.slug}/${nextChapter.slug}`}
                    className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill bg-sage-soft px-4 text-xs font-semibold text-ink transition-colors hover:opacity-90"
                  >
                    <span className="max-w-[11rem] truncate">
                      {nextChapter.title}
                    </span>
                    <ChevronRight
                      className="h-4 w-4 text-sage"
                      aria-hidden="true"
                    />
                  </Link>
                ) : (
                  <Link
                    href={`/truyen/${story.slug}`}
                    className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink hover:bg-sage-soft"
                  >
                    <span>Hoàn thành • Về trang truyện</span>
                  </Link>
                )}
              </div>
            </nav>
          </article>
        </div>

        {/* Thanh phát audio tích hợp ở cạnh dưới trang giấy (chỉ hiện khi chương có audio) */}
        {chapter.hasAudio &&
          (isAudioBarHidden ? (
            <div className="sticky bottom-3 z-20 mt-4 flex justify-end px-2 sm:bottom-4 sm:px-0">
              <button
                type="button"
                onClick={() => setIsAudioBarHidden(false)}
                aria-label="Hiện thanh phát audio"
                title="Hiện thanh phát audio"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-pill border border-line bg-glass px-3.5 text-xs font-semibold text-ink shadow-[var(--shadow-float)] backdrop-blur-md transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
              >
                <Headphones
                  className="h-4 w-4 text-sage"
                  aria-hidden="true"
                />
                <span>Trình phát</span>
              </button>
            </div>
          ) : (
            <ReaderAudioBar
              storyId={story.id}
              chapterSlug={chapter.slug}
              durationSeconds={chapter.durationSeconds}
              durationLabel={chapter.durationLabel}
              audioStatus={audioStatus}
              initialTime={resumeTime}
              onTogglePlay={() => void handleToggleAudio()}
              onHide={() => setIsAudioBarHidden(true)}
            />
          ))}
      </div>

      {/* Ngăn kéo Mục lục chương */}
      {tocOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Mục lục chương"
        >
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
            onClick={() => setTocOpen(false)}
          />
          <aside
            data-lenis-prevent
            className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-l border-line bg-surface p-5 shadow-[var(--shadow-float)]"
          >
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
              data-lenis-prevent
              className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1"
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
