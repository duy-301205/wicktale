"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Story, StoryChapter, SyncSegment } from "../types/story";
import { formatPlaybackTime } from "../utils/syncUtils";

interface OpenBookSpreadProps {
  readonly story: Story;
  readonly chapter: StoryChapter;
  readonly pages: readonly (readonly SyncSegment[])[];
  readonly spreadIndex: number;
  readonly activeSegmentId: string;
  readonly fontClass: string;
  readonly sizeClass: string;
  readonly isCompleted: boolean;
  readonly isFullscreen?: boolean;
  readonly prevChapter?: StoryChapter;
  readonly nextChapter?: StoryChapter;
  readonly onChangeSpread: (index: number) => void;
  readonly onSelectSegment: (segmentId: string, startTime: number) => void;
  readonly onMarkCompleted: () => void;
}

const turnButtonClass =
  "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern";

export function CornerLeaf({ flip = false }: { readonly flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 36 24"
      fill="none"
      aria-hidden="true"
      className={`h-4 w-6 opacity-55 ${flip ? "-scale-x-100" : ""}`}
    >
      <path
        d="M3 20 C12 18, 22 12, 32 4"
        stroke="var(--accent-secondary)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M12 17 C10 11, 16 8, 19 13 C16 17, 13 18, 12 17 Z"
        fill="var(--accent-track)"
        fillOpacity="0.65"
      />
      <path
        d="M22 11 C20 5, 27 3, 29 8 C26 12, 23 12, 22 11 Z"
        fill="var(--accent-track)"
        fillOpacity="0.65"
      />
    </svg>
  );
}

function SegmentList({
  segments,
  activeSegmentId,
  fontClass,
  sizeClass,
  onSelectSegment,
}: {
  readonly segments: readonly SyncSegment[];
  readonly activeSegmentId: string;
  readonly fontClass: string;
  readonly sizeClass: string;
  readonly onSelectSegment: (segmentId: string, startTime: number) => void;
}) {
  return (
    <div className={`space-y-3 ${fontClass} ${sizeClass}`}>
      {segments.map((segment) => {
        const isActive = activeSegmentId === segment.id;
        return (
          <button
            key={segment.id}
            type="button"
            onClick={() => onSelectSegment(segment.id, segment.startTime)}
            className={`block w-full cursor-pointer rounded-sm px-2.5 py-1.5 text-left transition-colors ${
              isActive
                ? "border-l-2 border-lantern bg-lantern-soft/45 text-ink"
                : "text-ink-secondary hover:bg-page/70 hover:text-ink"
            }`}
          >
            <span>{segment.text}</span>
            {isActive && (
              <span className="mt-1 block font-mono text-[11px] text-ink-muted tabular-nums">
                {formatPlaybackTime(segment.startTime)} –{" "}
                {formatPlaybackTime(segment.endTime)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function OpenBookSpread({
  story,
  chapter,
  pages,
  spreadIndex,
  activeSegmentId,
  fontClass,
  sizeClass,
  isCompleted,
  isFullscreen = false,
  prevChapter,
  nextChapter,
  onChangeSpread,
  onSelectSegment,
  onMarkCompleted,
}: OpenBookSpreadProps) {
  const totalSpreads = Math.max(1, Math.ceil(pages.length / 2));
  const safeSpread = Math.max(0, Math.min(totalSpreads - 1, spreadIndex));
  const [flip, setFlip] = useState<{
    spread: number;
    dir: "next" | "prev" | "none";
  }>({ spread: safeSpread, dir: "none" });
  if (flip.spread !== safeSpread) {
    setFlip({
      spread: safeSpread,
      dir: safeSpread > flip.spread ? "next" : "prev",
    });
  }
  const flipDirection = flip.dir;

  const leftIndex = safeSpread * 2;
  const rightIndex = leftIndex + 1;
  const leftSegments = pages[leftIndex] ?? [];
  const rightSegments = pages[rightIndex] ?? [];
  const isFirstSpread = safeSpread === 0;
  const isLastSpread = safeSpread === totalSpreads - 1;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-center gap-3 lg:gap-4">
        <button
          type="button"
          disabled={isFirstSpread}
          onClick={() => onChangeSpread(safeSpread - 1)}
          aria-label="Trang trước"
          className={`hidden lg:inline-flex ${turnButtonClass}`}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Bìa cứng sách mở giữ nguyên nét nhẹ nhàng, chiều cao gọn trọn màn hình */}
        <div className="relative w-full max-w-[64rem] rounded-xl border-4 border-sage/55 bg-sage/20 p-1.5 shadow-[var(--shadow-float)] sm:p-2">
          {/* Dải ruy-băng đánh dấu trang */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 right-10 z-30 h-10 w-5 bg-sage shadow-xs"
            style={{
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)",
            }}
          />

          <div
            className={`relative grid overflow-hidden rounded-lg border border-line bg-surface lg:grid-cols-2 ${
              isFullscreen
                ? "lg:h-[35rem] xl:h-[37rem]"
                : "lg:h-[30rem] xl:h-[32.5rem]"
            }`}
          >
              {/* Gáy sách ở giữa với bóng cong 3D */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-12 -translate-x-1/2 lg:block"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(43,54,35,0.06) 35%, rgba(43,54,35,0.16) 50%, rgba(43,54,35,0.06) 65%, transparent 100%)",
                }}
              />

              {/* Trang trái */}
              <div
                key={`left-${safeSpread}`}
                className={`flex flex-col justify-between overflow-y-auto px-5 py-6 sm:px-9 sm:py-7 lg:h-full ${
                  flipDirection === "prev" ? "animate-book-flip-prev" : ""
                }`}
              >
                <div className="space-y-4">
                  {isFirstSpread && (
                    <header className="space-y-1.5 border-b border-line pb-3.5 text-center">
                      <p className="font-serif text-xs font-semibold tracking-wide text-sage uppercase">
                        Chương {chapter.number}
                      </p>
                      <h1 className="font-serif text-xl font-bold tracking-tight text-ink sm:text-2xl">
                        {chapter.title}
                      </h1>
                      {chapter.hasAudio && (
                        <p className="text-[11px] text-ink-muted">
                          {chapter.isSyntheticVoice
                            ? "Giọng tổng hợp"
                            : "Giọng thu"}{" "}
                          • {chapter.durationLabel}
                        </p>
                      )}
                    </header>
                  )}

                  <SegmentList
                    segments={leftSegments}
                    activeSegmentId={activeSegmentId}
                    fontClass={fontClass}
                    sizeClass={sizeClass}
                    onSelectSegment={onSelectSegment}
                  />
                </div>

                <div className="flex items-center justify-between pt-4">
                  <CornerLeaf />
                  <p className="font-mono text-xs text-ink-muted tabular-nums">
                    — {leftIndex + 1} —
                  </p>
                  <span className="w-6" aria-hidden="true" />
                </div>
              </div>

              {/* Trang phải */}
              <div
                key={`right-${safeSpread}`}
                className={`flex flex-col justify-between overflow-y-auto border-t border-line px-5 py-6 sm:px-9 sm:py-7 lg:h-full lg:border-t-0 lg:border-l ${
                  flipDirection === "next" ? "animate-book-flip-next" : ""
                }`}
              >
                <div className="space-y-4">
                  {rightSegments.length > 0 ? (
                    <SegmentList
                      segments={rightSegments}
                      activeSegmentId={activeSegmentId}
                      fontClass={fontClass}
                      sizeClass={sizeClass}
                      onSelectSegment={onSelectSegment}
                    />
                  ) : (
                    <div className="flex h-full min-h-[12rem] items-center justify-center text-center text-xs text-ink-muted">
                      Hết nội dung chương {chapter.number}
                    </div>
                  )}

                  {isLastSpread && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                      {prevChapter ? (
                        <Link
                          href={`/doc/${story.slug}/${prevChapter.slug}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill border border-line bg-page px-3.5 text-xs font-semibold text-ink hover:border-line-strong"
                        >
                          <ChevronLeft
                            className="h-3.5 w-3.5 text-sage"
                            aria-hidden="true"
                          />
                          <span>Chương trước</span>
                        </Link>
                      ) : (
                        <span />
                      )}

                      {nextChapter ? (
                        <Link
                          href={`/doc/${story.slug}/${nextChapter.slug}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill bg-sage-soft px-4 text-xs font-semibold text-ink hover:opacity-90"
                        >
                          <span>{nextChapter.title}</span>
                          <ChevronRight
                            className="h-3.5 w-3.5 text-sage"
                            aria-hidden="true"
                          />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled={isCompleted}
                          onClick={onMarkCompleted}
                          className="inline-flex min-h-[38px] cursor-pointer items-center rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink hover:bg-sage-soft disabled:cursor-default"
                        >
                          {isCompleted
                            ? "Đã hoàn thành"
                            : "Đánh dấu đã đọc xong"}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3">
                  <span className="w-6" aria-hidden="true" />
                  <p className="font-mono text-xs text-ink-muted tabular-nums">
                    — {rightIndex + 1} —
                  </p>
                  <CornerLeaf flip />
                </div>
              </div>
            </div>
        </div>

        <button
          type="button"
          disabled={isLastSpread}
          onClick={() => onChangeSpread(safeSpread + 1)}
          aria-label="Trang sau"
          className={`hidden lg:inline-flex ${turnButtonClass}`}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Điều hướng trang trên màn hình nhỏ */}
      <div className="flex items-center justify-center gap-3 lg:hidden">
        <button
          type="button"
          disabled={isFirstSpread}
          onClick={() => onChangeSpread(safeSpread - 1)}
          aria-label="Trang trước"
          className={turnButtonClass}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="font-mono text-xs text-ink-secondary tabular-nums">
          Trang {safeSpread + 1} / {totalSpreads}
        </span>
        <button
          type="button"
          disabled={isLastSpread}
          onClick={() => onChangeSpread(safeSpread + 1)}
          aria-label="Trang sau"
          className={turnButtonClass}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
