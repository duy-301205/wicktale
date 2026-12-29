"use client";

import { useState } from "react";
import {
  Bug,
  Check,
  Clock,
  CloudRain,
  Flame,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Waves,
  Wind,
  X,
} from "lucide-react";
import { usePlayerStore } from "@/features/player";
import {
  AMBIENT_CHANNELS,
  AMBIENT_PRESETS,
  type AmbientChannelId,
  useAmbientStore,
} from "../store/useAmbientStore";

type SoundCategory = "all" | "nature" | "cozy" | "active";

const CATEGORY_TABS: readonly {
  readonly id: SoundCategory;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả" },
  { id: "nature", label: "Thiên nhiên" },
  { id: "cozy", label: "Sinh hoạt" },
  { id: "active", label: "Đang bật" },
];

function getChannelCategory(id: AmbientChannelId): "nature" | "cozy" {
  return id === "clock" || id === "fire" ? "cozy" : "nature";
}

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
  const sleepTimerMinutes = usePlayerStore((state) => state.sleepTimerMinutes);
  const setSleepTimerMinutes = usePlayerStore(
    (state) => state.setSleepTimerMinutes,
  );
  const [category, setCategory] = useState<SoundCategory>("all");

  const visibleChannels = AMBIENT_CHANNELS.filter((channel) => {
    if (category === "active") return (volumes[channel.id] ?? 0) > 0;
    if (category === "all") return true;
    return getChannelCategory(channel.id) === category;
  });

  const activeChannels = AMBIENT_CHANNELS.filter(
    (channel) => (volumes[channel.id] ?? 0) > 0,
  );
  const activePreset = AMBIENT_PRESETS.find(
    (preset) => preset.id === activePresetId,
  );

  const handleToggleChannel = (id: AmbientChannelId, fallbackVolume: number) => {
    const current = volumes[id] ?? 0;
    if (current > 0) {
      setChannelVolume(id, 0);
    } else {
      setChannelVolume(id, fallbackVolume > 0 ? fallbackVolume : 35);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Âm thanh nền</h1>

      {/* Khối chính: Thư viện bên trái + Bộ trộn bên phải */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20.5rem]">
        {/* Thư viện âm thanh */}
        <section
          aria-labelledby="library-heading"
          className="rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-3.5">
            <h2
              id="library-heading"
              className="font-serif text-lg font-bold tracking-tight text-ink sm:text-xl"
            >
              Thư viện âm thanh
            </h2>

            <div
              role="tablist"
              aria-label="Phân loại âm thanh"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORY_TABS.map((tab) => {
                const selected = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setCategory(tab.id)}
                    className={`min-h-[32px] cursor-pointer rounded-pill border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                      selected
                        ? "border-sage bg-sage text-surface"
                        : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleChannels.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-secondary">
              Chưa có âm thanh nào đang bật. Hãy chọn ở tab Tất cả.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {visibleChannels.map((channel) => {
                const Icon = getChannelIcon(channel.id);
                const volume = volumes[channel.id] ?? 0;
                const isSelected = volume > 0;

                return (
                  <button
                    key={channel.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      handleToggleChannel(channel.id, channel.defaultVolume)
                    }
                    className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                      isSelected
                        ? "border-sage bg-sage-soft/35"
                        : "border-line bg-page/70 hover:border-line-strong hover:bg-sage-soft/25"
                    }`}
                  >
                    <div className="flex h-24 w-full items-center justify-center border-b border-line/60 bg-sage-soft/45 px-4 text-center">
                      <div className="space-y-1.5">
                        <span
                          aria-hidden="true"
                          className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface shadow-xs ${
                            isSelected ? "text-sage" : "text-ink-secondary"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <p className="line-clamp-1 text-[11px] text-ink-secondary">
                          {channel.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <span className="truncate text-xs font-bold text-ink sm:text-sm">
                        {channel.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? "border-sage bg-sage text-surface"
                            : "border-line bg-surface text-ink-secondary group-hover:border-line-strong"
                        }`}
                      >
                        {isSelected ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Bộ trộn âm thanh */}
        <aside
          aria-labelledby="mixer-heading"
          className="space-y-4 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]"
        >
          <div className="space-y-3 text-center">
            <h2
              id="mixer-heading"
              className="font-serif text-lg font-bold text-ink"
            >
              Bộ trộn âm thanh
            </h2>

            <button
              type="button"
              onClick={toggleEnabled}
              aria-pressed={isEnabled}
              aria-label={
                isEnabled ? "Tạm dừng âm thanh nền" : "Phát âm thanh nền"
              }
              className="mx-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line-strong/35 bg-lantern text-on-accent shadow-xs transition-colors hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {isEnabled ? (
                <Pause className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              )}
            </button>

            <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
              <span className="h-px flex-1 bg-line" />
              <span>{activePreset ? activePreset.title : "Phối tùy chỉnh"}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
          </div>

          {activeChannels.length === 0 ? (
            <p className="py-4 text-center text-xs leading-relaxed text-ink-secondary">
              Chọn một hoặc nhiều âm thanh ở thư viện bên trái để bắt đầu phối.
            </p>
          ) : (
            <div className="space-y-3.5">
              {activeChannels.map((channel) => {
                const Icon = getChannelIcon(channel.id);
                const volume = volumes[channel.id] ?? 0;
                const inputId = `ambient-mixer-${channel.id}`;

                return (
                  <div key={channel.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label
                        htmlFor={inputId}
                        className="flex min-w-0 items-center gap-2 font-semibold text-ink"
                      >
                        <Icon
                          className="h-3.5 w-3.5 shrink-0 text-sage"
                          aria-hidden="true"
                        />
                        <span className="truncate">{channel.label}</span>
                      </label>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-ink-secondary tabular-nums">
                          {volume}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setChannelVolume(channel.id, 0)}
                          aria-label={`Tắt ${channel.label}`}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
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
                );
              })}
            </div>
          )}

          {/* Hẹn giờ ngủ */}
          <div className="flex items-center justify-between gap-2 border-t border-line/70 pt-3.5 text-xs">
            <label
              htmlFor="ambient-sleep-timer"
              className="flex items-center gap-2 font-semibold text-ink"
            >
              <Moon className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              <span>Hẹn giờ ngủ</span>
            </label>
            <select
              id="ambient-sleep-timer"
              value={sleepTimerMinutes ?? ""}
              onChange={(event) => {
                const raw = event.target.value;
                setSleepTimerMinutes(raw ? Number(raw) : null);
              }}
              className="h-9 rounded-pill border border-line bg-page px-3 text-xs font-semibold text-ink focus:border-line-strong focus:outline-none"
            >
              <option value="">Tắt</option>
              <option value="15">15 phút</option>
              <option value="30">30 phút</option>
              <option value="45">45 phút</option>
            </select>
          </div>

          <button
            type="button"
            onClick={resetVolumes}
            className="flex min-h-[var(--touch-min)] w-full cursor-pointer items-center justify-center gap-2 rounded-pill border border-line-strong/35 bg-lantern px-4 text-xs font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:min-h-[40px]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đặt lại mặc định</span>
          </button>
        </aside>
      </div>

      {/* Bản phối gợi ý */}
      <section aria-labelledby="preset-heading" className="space-y-3">
        <h2
          id="preset-heading"
          className="font-serif text-lg font-bold tracking-tight text-ink sm:text-xl"
        >
          Bản phối gợi ý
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
                className={`group flex items-center justify-between gap-3 rounded-lg border p-3.5 text-left shadow-[var(--shadow-soft)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                  active
                    ? "border-lantern bg-lantern-soft/35"
                    : "border-line bg-surface hover:border-line-strong hover:bg-sage-soft/35"
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <span className="block truncate text-sm font-bold text-ink">
                    {preset.title}
                  </span>
                  <span className="line-clamp-2 block text-xs leading-relaxed text-ink-secondary">
                    {preset.description}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? "border-lantern bg-lantern text-on-accent"
                      : "border-line bg-page text-sage group-hover:border-line-strong group-hover:bg-sage-soft"
                  }`}
                >
                  {active ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-current" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
