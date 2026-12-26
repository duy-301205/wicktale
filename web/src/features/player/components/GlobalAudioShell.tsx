"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Headphones,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ambientAudioEngine, useAmbientStore } from "@/features/ambient";
import { useListeningTime } from "../hooks/useListeningTime";
import { type ListeningMode, usePlayerStore } from "../store/usePlayerStore";
import {
  getPlaybackTime,
  seekPlaybackTime,
  setPlaybackTime,
  subscribePlaybackSeek,
} from "../utils/playbackClock";

const MODE_OPTIONS: readonly {
  readonly id: ListeningMode;
  readonly label: string;
}[] = [
  { id: "read", label: "Chỉ đọc" },
  { id: "listen", label: "Nghe audio" },
  { id: "sync", label: "Vừa đọc vừa nghe" },
];

const SLEEP_OPTIONS: readonly {
  readonly label: string;
  readonly value: number | null;
}[] = [
  { label: "15p", value: 15 },
  { label: "30p", value: 30 },
  { label: "45p", value: 45 },
  { label: "Tắt", value: null },
];

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function parseDurationLabel(label: string): number {
  const parts = label.split(":").map(Number);
  if (
    parts.length === 2 &&
    !Number.isNaN(parts[0]) &&
    !Number.isNaN(parts[1])
  ) {
    return parts[0] * 60 + parts[1];
  }
  return 90;
}

export function GlobalAudioShell() {
  // Theo quy tắc dự án: chỉ có duy nhất một thẻ <audio> ở cấp app và không đưa currentTime vào React state.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeTextRef = useRef<HTMLSpanElement | null>(null);
  const sleepLabelRef = useRef<HTMLSpanElement | null>(null);
  const sleepMenuRef = useRef<HTMLDivElement | null>(null);

  const {
    currentTrack,
    isPlaying,
    mode,
    playbackRate,
    sleepTimerMinutes,
    sleepTimerEndsAt,
    togglePlay,
    pausePlayback,
    clearTrack,
    setMode,
    cyclePlaybackRate,
    setSleepTimerMinutes,
  } = usePlayerStore();
  const disableAmbient = useAmbientStore((state) => state.disableAmbient);

  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);

  const trackDuration = currentTrack
    ? (currentTrack.durationSeconds ??
      parseDurationLabel(currentTrack.durationLabel))
    : 0;

  // Reset mốc thời gian khi đổi track
  useEffect(() => {
    setPlaybackTime(currentTrack?.startTime ?? 0);
    if (timeTextRef.current && currentTrack) {
      timeTextRef.current.textContent = `00:00 / ${currentTrack.durationLabel}`;
    }
  }, [currentTrack]);

  // Đồng bộ đồng hồ bằng requestAnimationFrame (không re-render React)
  const audioUrl = currentTrack?.audioUrl;
  useListeningTime(audioRef, currentTrack?.chapterSlug ? audioUrl : undefined);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (audio.readyState >= 1) audio.currentTime = getPlaybackTime();
  }, [audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    audio.playbackRate = playbackRate;
  }, [audioUrl, playbackRate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (!isPlaying) {
      audio.pause();
      return;
    }
    let active = true;
    void audio.play().catch(() => {
      if (active) pausePlayback();
    });
    return () => {
      active = false;
    };
  }, [audioUrl, isPlaying, pausePlayback]);

  useEffect(() => {
    if (!currentTrack) {
      return;
    }

    const updateDomTime = (seconds: number) => {
      if (timeTextRef.current) {
        timeTextRef.current.textContent = `${formatSeconds(seconds)} / ${currentTrack.durationLabel}`;
      }
    };

    const unsubscribeSeek = subscribePlaybackSeek((seekTime) => {
      if (
        audioRef.current &&
        currentTrack.audioUrl &&
        audioRef.current.readyState >= 1
      ) {
        audioRef.current.currentTime = seekTime;
      }
      updateDomTime(seekTime);
    });

    if (!isPlaying) {
      updateDomTime(getPlaybackTime());
      return () => {
        unsubscribeSeek();
      };
    }

    let rafId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const deltaSeconds = Math.min(0.25, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      let nextTime = getPlaybackTime();
      if (currentTrack.audioUrl) {
        if (audioRef.current && audioRef.current.readyState >= 1)
          nextTime = audioRef.current.currentTime;
      } else {
        nextTime += deltaSeconds * playbackRate;
        if (trackDuration > 0 && nextTime >= trackDuration) {
          nextTime = 0;
        }
      }

      setPlaybackTime(nextTime);
      updateDomTime(nextTime);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      unsubscribeSeek();
    };
  }, [currentTrack, isPlaying, playbackRate, trackDuration]);

  // Đóng menu hẹn giờ khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    if (!sleepMenuOpen) {
      return;
    }

    const handleOutside = (event: MouseEvent) => {
      if (
        sleepMenuRef.current &&
        !sleepMenuRef.current.contains(event.target as Node)
      ) {
        setSleepMenuOpen(false);
      }
    };

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSleepMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [sleepMenuOpen]);

  // Bộ đếm ngược Đèn dầu hẹn giờ ngủ: 30 giây cuối tự lụi dần âm lượng rồi tắt hẳn
  useEffect(() => {
    if (!sleepTimerEndsAt) {
      if (audioRef.current) {
        audioRef.current.volume = 1;
      }
      ambientAudioEngine.setMasterScale(1);
      if (sleepLabelRef.current) {
        sleepLabelRef.current.textContent = "Hẹn giờ";
      }
      return;
    }

    const updateTimer = () => {
      const remainingSeconds = Math.max(
        0,
        Math.ceil((sleepTimerEndsAt - Date.now()) / 1000),
      );

      if (sleepLabelRef.current) {
        sleepLabelRef.current.textContent = formatSeconds(remainingSeconds);
      }

      if (remainingSeconds <= 30 && remainingSeconds > 0) {
        const scale = remainingSeconds / 30;
        if (audioRef.current) {
          audioRef.current.volume = scale;
        }
        ambientAudioEngine.setMasterScale(scale);
      }

      if (remainingSeconds <= 0) {
        if (audioRef.current) {
          if (!audioRef.current.paused) {
            audioRef.current.pause();
          }
          audioRef.current.volume = 1;
        }
        pausePlayback();
        disableAmbient();
        ambientAudioEngine.setMasterScale(1);
        setSleepTimerMinutes(null);
      }
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [disableAmbient, pausePlayback, setSleepTimerMinutes, sleepTimerEndsAt]);

  const handleSeekOffset = (deltaSeconds: number) => {
    const next = Math.max(
      0,
      Math.min(trackDuration || 9999, getPlaybackTime() + deltaSeconds),
    );
    seekPlaybackTime(next);
  };

  const handleToggleVoiceMute = () => {
    setIsVoiceMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  };

  const handleClosePlayer = () => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setPlaybackTime(0);
    clearTrack();
  };

  // Thẻ <audio> luôn giữ duy nhất ở cấp app; chỉ hiện thanh nổi khi có truyện đang phát.
  return (
    <>
      <audio
        ref={audioRef}
        preload="none"
        src={audioUrl}
        onLoadedMetadata={(event) => {
          event.currentTarget.currentTime = getPlaybackTime();
        }}
        onEnded={() => {
          setPlaybackTime(trackDuration);
          pausePlayback();
        }}
        onError={() => {
          if (audioUrl) pausePlayback();
        }}
      />

      {currentTrack && (
        <aside
          aria-label="Trình phát truyện nổi"
          className="pointer-events-none fixed inset-x-0 bottom-3 z-40 px-3 sm:bottom-4 sm:px-6"
        >
          <div className="pointer-events-auto mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 rounded-pill border border-line bg-glass px-3.5 py-2 shadow-[var(--shadow-float)] backdrop-blur-md sm:flex-nowrap sm:px-5">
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

            {/* Điều khiển phát, tua & tốc độ */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => handleSeekOffset(-15)}
                aria-label="Tua lùi 15 giây"
                title="Tua lùi 15 giây"
                className="hidden h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink sm:flex"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Tạm dừng" : "Phát"}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-lantern text-on-accent shadow-xs transition-colors hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play
                    className="h-4 w-4 translate-x-0.5"
                    aria-hidden="true"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSeekOffset(15)}
                aria-label="Tua tới 15 giây"
                title="Tua tới 15 giây"
                className="hidden h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-subtle hover:text-ink sm:flex"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
              </button>

              <span
                ref={timeTextRef}
                className="hidden font-mono text-xs text-ink-secondary tabular-nums sm:inline"
              >
                {`00:00 / ${currentTrack.durationLabel}`}
              </span>

              <button
                type="button"
                onClick={cyclePlaybackRate}
                aria-label={`Tốc độ phát ${playbackRate}x`}
                title="Đổi tốc độ phát"
                className="hidden min-h-[34px] rounded-pill border border-line bg-surface px-2.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:border-line-strong lg:inline-flex lg:items-center"
              >
                {playbackRate}x
              </button>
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

            {/* Hẹn giờ ngủ, tắt tiếng giọng đọc & nút đóng */}
            <div className="flex items-center gap-1.5">
              <div ref={sleepMenuRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setSleepMenuOpen((prev) => !prev)}
                  aria-expanded={sleepMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Hẹn giờ ngủ"
                  title="Đèn dầu hẹn giờ ngủ"
                  className={`inline-flex h-10 items-center gap-1.5 rounded-pill border px-3 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                    sleepTimerMinutes !== null
                      ? "border-lantern bg-lantern-soft/45 text-ink"
                      : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <Moon
                    className="h-3.5 w-3.5 text-lantern"
                    aria-hidden="true"
                  />
                  <span ref={sleepLabelRef} className="tabular-nums">
                    {sleepTimerMinutes !== null
                      ? `${sleepTimerMinutes}:00`
                      : "Hẹn giờ"}
                  </span>
                </button>

                {sleepMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Chọn thời gian hẹn giờ ngủ"
                    className="absolute right-0 bottom-full z-50 mb-2 w-40 rounded-md border border-line bg-surface p-1.5 shadow-[var(--shadow-float)]"
                  >
                    <p className="border-b border-line px-2.5 py-1.5 text-[10px] font-bold tracking-wide text-ink-secondary uppercase">
                      Đèn dầu hẹn giờ
                    </p>
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      {SLEEP_OPTIONS.map((option) => {
                        const active = sleepTimerMinutes === option.value;
                        return (
                          <button
                            key={option.label}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            onClick={() => {
                              setSleepTimerMinutes(option.value);
                              setSleepMenuOpen(false);
                            }}
                            className={`min-h-[34px] rounded-sm text-xs font-semibold transition-colors ${
                              active
                                ? "bg-lantern-soft/75 text-ink"
                                : "text-ink-secondary hover:bg-subtle hover:text-ink"
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={handleToggleVoiceMute}
                aria-pressed={isVoiceMuted}
                aria-label={
                  isVoiceMuted ? "Bật tiếng giọng đọc" : "Tắt tiếng giọng đọc"
                }
                title={
                  isVoiceMuted ? "Bật tiếng giọng đọc" : "Tắt tiếng giọng đọc"
                }
                className={`hidden h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:flex ${
                  isVoiceMuted
                    ? "bg-lantern-soft/70 text-ink"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink"
                }`}
              >
                {mode === "read" ? (
                  <Headphones className="h-4 w-4" aria-hidden="true" />
                ) : isVoiceMuted ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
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
      )}
    </>
  );
}
