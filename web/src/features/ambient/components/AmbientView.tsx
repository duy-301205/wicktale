"use client";

import {
  Bug,
  Clock,
  CloudRain,
  Flame,
  RotateCcw,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from "lucide-react";
import {
  AMBIENT_CHANNELS,
  AMBIENT_PRESETS,
  type AmbientChannelId,
  useAmbientStore,
} from "../store/useAmbientStore";

function getChannelIcon(id: AmbientChannelId) {
  switch (id) {
    case "rain":
      return CloudRain;
    case "wind":
      return Wind;
    case "cricket":
      return Bug;
    case "clock":
      return Clock;
    case "fire":
      return Flame;
    case "stream":
      return Waves;
  }
}

export function AmbientView() {
  const {
    isEnabled,
    activePresetId,
    volumes,
    toggleEnabled,
    setChannelVolume,
    applyPreset,
    resetVolumes,
  } = useAmbientStore();

  return (
    <div className="space-y-8">
      {/* Tiêu đề & nút bật/tắt tổng */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Bộ trộn âm thanh nền
          </h1>
          <p className="text-sm text-ink-secondary sm:text-base">
            Phối hợp các lớp âm thanh thiên nhiên tách biệt hoàn toàn với giọng
            đọc.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleEnabled}
            aria-pressed={isEnabled}
            className={`inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
              isEnabled
                ? "bg-gradient-to-r from-lantern-soft to-lantern text-on-accent shadow-xs"
                : "border border-line bg-surface text-ink hover:border-line-strong hover:bg-sage-soft"
            }`}
          >
            {isEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-sage" aria-hidden="true" />
            )}
            <span>{isEnabled ? "Đang bật âm thanh nền" : "Bật âm thanh nền"}</span>
          </button>

          <button
            type="button"
            onClick={resetVolumes}
            className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mặc định</span>
          </button>
        </div>
      </header>

      {/* Các không gian chọn nhanh (Presets) */}
      <section aria-labelledby="preset-heading" className="space-y-3">
        <h2
          id="preset-heading"
          className="text-lg font-bold tracking-tight text-ink"
        >
          Không gian gợi ý
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AMBIENT_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                aria-pressed={active}
                className={`flex min-h-[104px] flex-col justify-between rounded-lg border p-4 text-left shadow-[var(--shadow-soft)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                  active
                    ? "border-lantern bg-lantern-soft/35"
                    : "border-line bg-surface hover:border-line-strong hover:bg-sage-soft/45"
                }`}
              >
                <span className="text-sm font-bold text-ink">
                  {preset.title}
                </span>
                <span className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {preset.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Lưới chỉnh từng lớp âm thanh */}
      <section aria-labelledby="channels-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="channels-heading"
            className="text-lg font-bold tracking-tight text-ink"
          >
            Tùy chỉnh từng lớp âm thanh
          </h2>
          <span className="text-xs text-ink-muted">
            Âm lượng độc lập với giọng đọc
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AMBIENT_CHANNELS.map((channel) => {
            const Icon = getChannelIcon(channel.id);
            const volume = volumes[channel.id] ?? 0;
            const inputId = `ambient-page-${channel.id}`;
            const isActive = isEnabled && volume > 0;

            return (
              <article
                key={channel.id}
                className={`rounded-lg border p-5 shadow-[var(--shadow-soft)] transition-colors ${
                  isActive
                    ? "border-line-strong bg-surface"
                    : "border-line bg-surface/85"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line ${
                        isActive
                          ? "bg-sage-soft text-sage"
                          : "bg-page text-ink-muted"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <label
                        htmlFor={inputId}
                        className="block text-sm font-bold text-ink"
                      >
                        {channel.label}
                      </label>
                      <p className="text-xs text-ink-secondary">
                        {channel.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">Cường độ</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      {volume}%
                    </span>
                  </div>
                  <input
                    id={inputId}
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={(event) =>
                      setChannelVolume(channel.id, Number(event.target.value))
                    }
                    className="h-2 w-full cursor-pointer appearance-none rounded-pill bg-subtle accent-sage"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
