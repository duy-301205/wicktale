"use client";

import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Clock } from "lucide-react";
import { getAccessToken } from "@/features/auth";

interface ReadingStats {
  readonly reading_count: number;
  readonly completed_count: number;
  readonly listening_seconds: number;
}

const CARDS = [
  { key: "reading_count", label: "Đang đọc & nghe", icon: BookOpen },
  { key: "completed_count", label: "Đã hoàn thành", icon: CheckCircle2 },
  { key: "listening_seconds", label: "Thời gian nghe", icon: Clock },
] as const;

const COPY = {
  loading: "Đang tải thống kê…",
  failed: "Chưa thể tải thống kê đọc và nghe.",
  retry: "Thử lại",
} as const;

function parseStats(value: unknown): ReadingStats {
  if (!value || typeof value !== "object")
    throw new Error("Invalid reading stats");
  const row = value as Record<string, unknown>;
  const readCount = (key: keyof ReadingStats): number => {
    const count = row[key];
    if (
      typeof count !== "number" ||
      !Number.isSafeInteger(count) ||
      count < 0
    ) {
      throw new Error("Invalid reading stat");
    }
    return count;
  };
  return {
    reading_count: readCount("reading_count"),
    completed_count: readCount("completed_count"),
    listening_seconds: readCount("listening_seconds"),
  };
}

function formatListening(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0)
    return minutes ? `${hours} giờ ${minutes} phút` : `${hours} giờ`;
  return minutes ? `${minutes} phút` : `${seconds} giây`;
}

export function ProfileReadingStats() {
  const [stats, setStats] = useState<ReadingStats>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const load = async () => {
      const token = await getAccessToken();
      const url = new URL(
        "/v1/me/reading-stats",
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
      );
      const result = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal,
      });
      if (!result.ok) throw new Error(`Reading stats HTTP ${result.status}`);
      const data = parseStats(await result.json());
      if (!signal.aborted) setStats(data);
    };
    void load().catch(() => {
      if (!signal.aborted) setFailed(true);
    });

    return () => controller.abort();
  }, [revision]);

  return (
    <div className="mt-6">
      {failed ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-error" role="alert">
            {COPY.failed}
          </p>
          <button
            type="button"
            className="min-h-[var(--touch-min)] cursor-pointer px-2 text-sm font-semibold text-sage"
            onClick={() => {
              setFailed(false);
              setRevision((previous) => previous + 1);
            }}
          >
            {COPY.retry}
          </button>
        </div>
      ) : !stats ? (
        <p className="text-sm text-ink-secondary" role="status">
          {COPY.loading}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {CARDS.map(({ key, label, icon: Icon }) => (
            <div
              key={key}
              className="flex items-center gap-3 rounded-md border border-line bg-surface/90 px-4 py-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-ink-secondary">
                  {label}
                </p>
                <p className="text-sm font-bold text-ink">
                  {key === "listening_seconds"
                    ? formatListening(stats[key])
                    : `${stats[key]} truyện`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
