"use client";

import { useEffect, useRef } from "react";
import { ChevronDown, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import {
  getPlaybackTime,
  seekPlaybackTime,
  subscribePlaybackSeek,
  usePlayerStore,
} from "@/features/player";
import { formatPlaybackTime } from "../utils/syncUtils";

interface ReaderAudioBarProps {
  readonly storyId: string;
  readonly chapterSlug: string;
  readonly durationSeconds: number;
  readonly durationLabel: string;
  readonly audioStatus: "idle" | "loading" | "error";
  readonly initialTime: number;
  readonly onTogglePlay: () => void;
  readonly onHide: () => void;
}

export function ReaderAudioBar({
  storyId,
  chapterSlug,
  durationSeconds,
  durationLabel,
  audioStatus,
  initialTime,
  onTogglePlay,
  onHide,
}: ReaderAudioBarProps) {
  const { currentTrack, isPlaying, playbackRate, cyclePlaybackRate } =
    usePlayerStore();

  const timeRef = useRef<HTMLSpanElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const rangeRef = useRef<HTMLInputElement | null>(null);

  const isSameTrack =
    currentTrack?.storyId === storyId &&
    currentTrack?.chapterSlug === chapterSlug;
  const isChapterPlaying = isSameTrack && isPlaying;
  const safeDuration = Math.max(1, durationSeconds);

  // Cập nhật thanh tiến độ và đồng hồ bằng ref + rAF (không đưa currentTime vào React state)
  useEffect(() => {
    const paintTime = (seconds: number) => {
      const clamped = Math.max(0, Math.min(safeDuration, seconds));
      const percent = (clamped / safeDuration) * 100;
      if (timeRef.current) {
        timeRef.current.textContent = `${formatPlaybackTime(clamped)} / ${durationLabel}`;
      }
      if (fillRef.current) {
        fillRef.current.style.width = `${percent}%`;
      }
      if (thumbRef.current) {
        thumbRef.current.style.left = `${percent}%`;
      }
      if (rangeRef.current) {
        rangeRef.current.value = String(Math.round(clamped));
      }
    };

    paintTime(isSameTrack ? getPlaybackTime() : initialTime);

    const unsubscribeSeek = subscribePlaybackSeek((seekTime) => {
      if (isSameTrack) {
        paintTime(seekTime);
      }
    });

    if (!isChapterPlaying) {
      return unsubscribeSeek;
    }

    let rafId = 0;
    const tick = () => {
      paintTime(getPlaybackTime());
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      unsubscribeSeek();
    };
  }, [
    durationLabel,
    initialTime,
    isChapterPlaying,
    isSameTrack,
    safeDuration,
  ]);

  const handleSeekOffset = (deltaSeconds: number) => {
    const base = isSameTrack ? getPlaybackTime() : initialTime;
    const next = Math.max(0, Math.min(safeDuration, base + deltaSeconds));
    seekPlaybackTime(next);
  };

  const handleScrub = (nextSeconds: number) => {
    seekPlaybackTime(Math.max(0, Math.min(safeDuration, nextSeconds)));
  };

  return (
    <div className="sticky bottom-3 z-20 mx-auto mt-6 w-full max-w-[42rem] px-2 sm:bottom-4 sm:px-0">
      <div className="rounded-2xl border border-line bg-glass px-4 py-2.5 shadow-[var(--shadow-float)] backdrop-blur-md sm:rounded-pill sm:px-5 sm:py-2">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3.5">
          {/* Thời gian + Thanh tua tiến độ */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span
              ref={timeRef}
              className="shrink-0 font-mono text-xs font-medium text-ink-secondary tabular-nums"
            >
              {`${formatPlaybackTime(initialTime)} / ${durationLabel}`}
            </span>

            <div className="relative flex h-6 flex-1 items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  ref={fillRef}
                  className="h-full rounded-full bg-sage-track"
                  style={{
                    width: `${Math.min(100, (initialTime / safeDuration) * 100)}%`,
                  }}
                />
              </div>
              <div
                ref={thumbRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-sage bg-surface shadow-xs"
                style={{
                  left: `${Math.min(100, (initialTime / safeDuration) * 100)}%`,
                }}
              />
              <input
                ref={rangeRef}
                type="range"
                min={0}
                max={safeDuration}
                defaultValue={Math.round(initialTime)}
                onChange={(event) => handleScrub(Number(event.target.value))}
                aria-label="Tua tiến độ audio"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px shrink-0 bg-line sm:block"
          />

          {/* Cụm nút điều khiển phát, tua 15s, tốc độ & ẩn thanh phát */}
          <div className="flex items-center justify-center gap-2 sm:justify-end sm:gap-2">
            <button
              type="button"
              onClick={() => handleSeekOffset(-15)}
              aria-label="Tua lùi 15 giây"
              title="Tua lùi 15 giây"
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              <span className="pointer-events-none absolute text-[9px] font-bold text-ink tabular-nums">
                15
              </span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              disabled={audioStatus === "loading"}
              aria-label={isChapterPlaying ? "Tạm dừng" : "Phát giọng đọc"}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-lantern text-on-accent shadow-xs transition-colors hover:bg-lantern-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {isChapterPlaying ? (
                <Pause className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Play
                  className="h-4.5 w-4.5 translate-x-0.5 fill-current"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSeekOffset(15)}
              aria-label="Tua tới 15 giây"
              title="Tua tới 15 giây"
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <RotateCw className="h-5 w-5" aria-hidden="true" />
              <span className="pointer-events-none absolute text-[9px] font-bold text-ink tabular-nums">
                15
              </span>
            </button>

            <span aria-hidden="true" className="h-5 w-px bg-line" />

            <button
              type="button"
              onClick={cyclePlaybackRate}
              aria-label={`Tốc độ phát ${playbackRate}x`}
              title="Đổi tốc độ phát"
              className="inline-flex min-h-[36px] min-w-[44px] cursor-pointer items-center justify-center rounded-pill px-2 font-mono text-xs font-semibold text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {playbackRate}x
            </button>

            <span aria-hidden="true" className="h-5 w-px bg-line" />

            <button
              type="button"
              onClick={onHide}
              aria-label="Ẩn thanh phát audio"
              title="Ẩn thanh phát"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <ChevronDown className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
