"use client";

import { useEffect, useState } from "react";
import { adminRequest, numeric, object } from "../utils/adminApi";

const metrics = [
  ["stories", "Tổng số truyện"],
  ["published", "Đã xuất bản"],
  ["chapters", "Tổng số chương"],
  ["missing_audio", "Chương thiếu audio hoặc sync"],
  ["stale_audio", "Chương cần cập nhật audio"],
] as const;

export function AdminOverviewView() {
  const [counts, setCounts] = useState<number[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    const request = new AbortController();
    adminRequest("/v1/admin/overview", "GET", undefined, request.signal)
      .then(object)
      .then((data) => setCounts(metrics.map(([key]) => numeric(data[key]))))
      .catch(() => {
        if (!request.signal.aborted) setError("Không tải được thống kê.");
      });
    return () => request.abort();
  }, []);

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">Tổng quan</h1>
      {error && <p role="alert">{error}</p>}
      {!error && !counts.length && <p role="status">Đang tải thống kê…</p>}
      {!!counts.length && (
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map(([key, label], index) => (
            <div
              className="rounded-lg border border-line bg-surface p-5"
              key={key}
            >
              <dt className="text-ink-secondary">{label}</dt>
              <dd className="text-3xl font-bold">{counts[index]}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
