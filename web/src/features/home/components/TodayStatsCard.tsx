"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Flame,
  Headphones,
  Lamp,
  Target,
} from "lucide-react";
import { getAccessToken } from "@/features/auth";
import { loadTodayActivity, type TodayActivity } from "@/features/stories";

function formatMinutes(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  if (safe > 0 && safe < 60) return "< 1 phút";
  return `${Math.floor(safe / 60)} phút`;
}

export function TodayStatsCard({ userId }: { readonly userId: string }) {
  const [activity, setActivity] = useState<TodayActivity | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(8000),
    ]);
    void getAccessToken()
      .then((token) => loadTodayActivity(token, signal))
      .then(
        (data) => {
          if (!controller.signal.aborted) {
            setActivity(data);
            setFailed(false);
          }
        },
        () => {
          if (!controller.signal.aborted) setFailed(true);
        },
      );
    return () => controller.abort();
  }, [userId]);

  const readingSec = activity?.readingSeconds ?? 0;
  const listeningSec = activity?.listeningSeconds ?? 0;
  const streakDays = activity?.streakDays ?? 0;
  const targetSec = activity?.dailyGoal.targetSeconds ?? 1200;
  const progressSec = activity?.dailyGoal.progressSeconds ?? 0;
  const goalPercent =
    targetSec > 0
      ? Math.min(100, Math.round((progressSec / targetSec) * 100))
      : 0;
  const progressMin = Math.floor(progressSec / 60);
  const targetMin = Math.max(1, Math.round(targetSec / 60));

  return (
    <section
      aria-labelledby="today-stats-heading"
      className="flex flex-col justify-between rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)]"
    >
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-line/70 pb-2.5">
          <h2
            id="today-stats-heading"
            className="font-serif text-base font-bold text-ink"
          >
            Thống kê hôm nay
          </h2>
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-lantern-soft/75 text-ink"
          >
            <Lamp className="h-3.5 w-3.5" />
          </span>
        </div>

        {failed ? (
          <p className="py-4 text-xs text-ink-secondary">
            Chưa tải được thống kê hôm nay.
          </p>
        ) : (
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-ink-secondary">
                <BookOpen className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                <span>Đã đọc</span>
              </dt>
              <dd className="font-bold text-ink tabular-nums">
                {activity ? formatMinutes(readingSec) : "—"}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-ink-secondary">
                <Headphones
                  className="h-3.5 w-3.5 text-sage"
                  aria-hidden="true"
                />
                <span>Đã nghe</span>
              </dt>
              <dd className="font-bold text-ink tabular-nums">
                {activity ? formatMinutes(listeningSec) : "—"}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-ink-secondary">
                <Flame
                  className="h-3.5 w-3.5 text-lantern-hover"
                  aria-hidden="true"
                />
                <span>Chuỗi hoạt động</span>
              </dt>
              <dd className="font-bold text-ink tabular-nums">
                {activity ? `${streakDays} ngày` : "—"}
              </dd>
            </div>

            <div className="border-t border-line/70 pt-2.5">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-ink-secondary">
                  <Target className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                  <span>Mục tiêu</span>
                </dt>
                <dd className="font-bold text-ink tabular-nums">
                  {activity ? `${progressMin}/${targetMin} phút` : "—"}
                </dd>
              </div>
              <div
                role="progressbar"
                aria-label="Tiến độ mục tiêu hôm nay"
                aria-valuenow={goalPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-subtle"
              >
                <div
                  className="h-full rounded-pill bg-sage-track transition-[width] duration-300"
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
            </div>
          </dl>
        )}
      </div>

      <div className="mt-3 border-t border-line/70 pt-2.5 text-center">
        <Link
          href="/ho-so"
          className="inline-flex min-h-[32px] items-center gap-1 text-xs font-semibold text-sage transition-colors hover:text-ink"
        >
          <span>Xem chi tiết</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
