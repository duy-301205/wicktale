"use client";

import { useEffect, useState } from "react";

interface PageData {
  readonly items: readonly unknown[];
  readonly hasMore: boolean;
}

export function usePagedList<T extends PageData>(
  load: (page: number, signal: AbortSignal) => Promise<T>,
  enabled = true,
  delay = 0,
) {
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    load: typeof load;
    page: number;
    revision: number;
    data?: T;
  }>();

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(() => {
      void load(page, signal).then(
        (data) => {
          if (signal.aborted) return;
          if (!data.items.length && page > 0) {
            setPage(page - 1);
            return;
          }
          setResult({ load, page, revision, data });
        },
        () => {
          if (!signal.aborted) setResult({ load, page, revision });
        },
      );
    }, delay);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [delay, enabled, load, page, revision]);

  const current =
    enabled &&
    result?.load === load &&
    result.page === page &&
    result.revision === revision
      ? result
      : undefined;

  return {
    page,
    setPage,
    data: current?.data,
    loading: enabled && !current,
    failed: Boolean(current && !current.data),
    refresh: () => setRevision((value) => value + 1),
  };
}
