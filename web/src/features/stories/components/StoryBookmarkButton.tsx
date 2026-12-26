"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { getAccessToken } from "@/features/auth";
import { readBookmark, writeBookmark } from "../utils/readingApi";

export function StoryBookmarkButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void getAccessToken()
      .then((token) => readBookmark(slug, token, signal))
      .then(
        (value) => {
          if (!signal.aborted) {
            setSaved(value);
            setLoading(false);
          }
        },
        () => {
          if (!signal.aborted) {
            setFailed(true);
            setLoading(false);
          }
        },
      );
    return () => controller.abort();
  }, [slug]);

  const toggle = async () => {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    try {
      await writeBookmark(slug, !saved, await getAccessToken());
      setSaved(!saved);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        aria-pressed={saved}
        onClick={toggle}
        className="inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-2 rounded-pill border border-line bg-page px-5 text-sm font-semibold text-ink hover:bg-sage-soft disabled:cursor-wait"
      >
        <Bookmark
          className={`h-4 w-4 text-sage ${saved ? "fill-current" : ""}`}
          aria-hidden="true"
        />
        {saved ? "Bỏ lưu truyện" : "Lưu vào tủ sách"}
      </button>
      {failed && (
        <p role="alert" className="mt-1 text-xs text-error">
          Chưa thể cập nhật tủ sách.
        </p>
      )}
    </div>
  );
}
