"use client";

import { Bug, Clock, CloudRain, Wind } from "lucide-react";
import {
  AMBIENT_CHANNELS,
  type AmbientChannelId,
  useAmbientStore,
} from "@/features/ambient";

const WIDGET_CHANNEL_IDS: readonly AmbientChannelId[] = [
  "rain",
  "wind",
  "cricket",
  "clock",
];

function renderChannelIcon(id: AmbientChannelId) {
  switch (id) {
    case "rain":
      return CloudRain;
    case "wind":
      return Wind;
    case "cricket":
      return Bug;
    default:
      return Clock;
  }
}

export function AmbientMixerCard() {
  const { volumes, setChannelVolume } = useAmbientStore();
  const channels = AMBIENT_CHANNELS.filter((channel) =>
    WIDGET_CHANNEL_IDS.includes(channel.id)
  );

  return (
    <section
      aria-labelledby="ambient-mixer-heading"
      className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="ambient-mixer-heading"
          className="text-xs font-bold tracking-wide text-ink uppercase"
        >
          Bộ trộn âm thanh nền
        </h2>
        <span className="rounded-pill bg-sage-soft px-2.5 py-0.5 text-[11px] font-medium text-ink">
          Tách giọng đọc
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {channels.map((channel) => {
          const Icon = renderChannelIcon(channel.id);
          const volume = volumes[channel.id] ?? 0;
          const inputId = `ambient-${channel.id}`;

          return (
            <div key={channel.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={inputId}
                  className="flex items-center gap-2 font-medium text-ink"
                >
                  <Icon className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                  <span>{channel.label}</span>
                </label>
                <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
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
          );
        })}
      </div>
    </section>
  );
}
