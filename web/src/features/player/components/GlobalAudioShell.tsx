"use client";

import { useRef, useState } from "react";
import { BookOpen, Headphones, Pause, Play, Volume2, X } from "lucide-react";
import {
  type ListeningMode,
  usePlayerStore,
} from "../store/usePlayerStore";

const MODE_OPTIONS: readonly {
  readonly id: ListeningMode;
  readonly label: string;
}[] = [
  { id: "read", label: "Chỉ đọc" },
  { id: "listen", label: "Nghe audio" },
  { id: "sync", label: "Vừa đọc vừa nghe" },
];

export function GlobalAudioShell() {
  // Theo quy tắc dự án: chỉ có duy nhất một thẻ <audio> ở cấp app.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const {
    currentTrack,
    isPlaying,
    mode,
    sleepTimerMinutes,
    togglePlay,
    clearTrack,
    setMode,
  } = usePlayerStore();
  const [ambientMuted, setAmbientMuted] = useState(false);

  const handleClosePlayer = () => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    clearTrack();
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (audio && audio.src) {
      if (audio.paused) {
        void audio.play();
      } else {
        audio.pause();
      }
    }
    togglePlay();
  };

  // Thẻ <audio> luôn giữ duy nhất ở cấp app; chỉ hiện thanh nổi khi có truyện đang phát.
  if (!currentTrack) {
    return <audio ref={audioRef} preload="none" />;
  }

  return (
    <>
      <audio ref={audioRef} preload="none" />

      <aside
        aria-label="Trình phát truyện nổi"
        className="pointer-events-none fixed inset-x-0 bottom-3 z-40 px-3 sm:bottom-4 sm:px-6"
      >
        <div className="pointer-events-auto mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-pill border border-line bg-glass px-3.5 py-2 shadow-[var(--shadow-float)] backdrop-blur-md sm:flex-nowrap sm:px-5">
          {/* Thông tin truyện đang chọn */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-sage-soft text-sage"
            >
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">
                {currentTrack.title}
              </p>
              <p className="truncate text-xs text-ink-secondary">
                {currentTrack.chapterTitle}
                {currentTrack.isSyntheticVoice ? " • Giọng tổng hợp" : ""}
              </p>
            </div>
          </div>

          {/* Nút điều khiển phát chính */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? "Tạm dừng" : "Phát"}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-lantern text-on-accent shadow-xs transition-colors hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
              )}
            </button>
            <span className="hidden font-mono text-xs text-ink-secondary tabular-nums sm:inline">
              {`00:00 / ${currentTrack.durationLabel}`}
            </span>
          </div>

          {/* Ba chế độ đọc / nghe theo README */}
          <div
            role="group"
            aria-label="Chế độ trải nghiệm"
            className="hidden items-center gap-1 rounded-pill border border-line bg-subtle/70 p-1 md:flex"
          >
            {MODE_OPTIONS.map((option) => {
              const active = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMode(option.id)}
                  aria-pressed={active}
                  className={`min-h-[34px] rounded-pill px-3 text-xs font-medium transition-colors ${
                    active
                      ? "bg-surface text-ink shadow-xs"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Âm thanh nền, hẹn giờ & nút đóng */}
          <div className="flex items-center gap-1.5">
            {sleepTimerMinutes !== null && (
              <span className="hidden rounded-pill border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-ink-secondary sm:inline-block">
                {sleepTimerMinutes}m
              </span>
            )}
            <button
              type="button"
              onClick={() => setAmbientMuted((prev) => !prev)}
              aria-pressed={ambientMuted}
              aria-label={
                ambientMuted ? "Bật âm thanh nền" : "Tắt tiếng âm thanh nền"
              }
              className="hidden h-11 w-11 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:flex"
            >
              {mode === "read" ? (
                <Headphones className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={handleClosePlayer}
              aria-label="Đóng trình phát"
              title="Đóng trình phát"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
