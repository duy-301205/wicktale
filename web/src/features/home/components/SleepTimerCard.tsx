"use client";

import { Flame } from "lucide-react";
import { usePlayerStore } from "@/features/player";

const TIMER_OPTIONS: readonly {
  readonly label: string;
  readonly value: number | null;
}[] = [
  { label: "15p", value: 15 },
  { label: "30p", value: 30 },
  { label: "45p", value: 45 },
  { label: "Tắt", value: null },
];

export function SleepTimerCard() {
  const { sleepTimerMinutes, setSleepTimerMinutes } = usePlayerStore();

  return (
    <section
      aria-labelledby="sleep-timer-heading"
      className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]"
    >
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-lantern-soft/55 text-lantern"
        >
          <Flame className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1">
          <h2
            id="sleep-timer-heading"
            className="text-xs font-bold tracking-wide text-ink uppercase"
          >
            Đèn dầu hẹn giờ
          </h2>
          <p className="mt-1 text-sm font-semibold text-ink">
            {sleepTimerMinutes !== null
              ? `${sleepTimerMinutes} phút còn lại`
              : "Đang tắt hẹn giờ"}
          </p>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Đèn lụi dần, âm thanh nhỏ dần theo giấc ngủ
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Chọn thời gian tắt đèn"
        className="mt-4 grid grid-cols-4 gap-1.5"
      >
        {TIMER_OPTIONS.map((option) => {
          const isActive = sleepTimerMinutes === option.value;
          return (
            <button
              key={option.label}
              type="button"
              onClick={() => setSleepTimerMinutes(option.value)}
              aria-pressed={isActive}
              className={`min-h-[38px] rounded-pill border text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                isActive
                  ? "border-lantern bg-lantern-soft/75 text-ink"
                  : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
