"use client";

import { useEffect, useState } from "react";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { WicktaleLoader } from "@/features/layout";
import type { MockStory, StoryChapter } from "../types/story";
import { loadChapter, loadStory } from "../utils/storyApi";
import { readProgress, type ReadingProgress } from "../utils/readingApi";
import { StoryDetailView } from "./StoryDetailView";
import { StoryReaderView } from "./StoryReaderView";

export function ApiStoryView({
  slug,
  chapterSlug,
  fallback,
}: {
  slug: string;
  chapterSlug?: string;
  fallback?: MockStory;
}) {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hasHydrated);
  const [result, setResult] = useState<{
    story: MockStory | null;
    chapter?: StoryChapter;
    progress?: ReadingProgress | null;
    failed?: boolean;
  }>();
  const userId = user?.id;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const load = async () => {
      let story: MockStory | null;
      try {
        story = (await loadStory(slug, signal)) ?? fallback ?? null;
      } catch (error) {
        if (!fallback || signal.aborted) throw error;
        story = fallback;
      }
      const summary = story?.chapters.find(
        (chapter) => chapter.slug === chapterSlug,
      );
      let chapter = summary;
      let progress: ReadingProgress | null = null;
      if (story?.fromApi && userId) {
        const token = await getAccessToken();
        [chapter, progress] = await Promise.all([
          summary ? loadChapter(slug, summary.slug, token, signal) : undefined,
          readProgress(slug, token, signal).catch(() => null),
        ]);
      }
      if (!signal.aborted) setResult({ story, chapter, progress });
    };
    void load().catch(() => {
      if (!signal.aborted) setResult({ story: null, failed: true });
    });

    return () => controller.abort();
  }, [slug, chapterSlug, fallback, userId]);

  if (!result || (chapterSlug && !hydrated))
    return <WicktaleLoader label="Đang tải truyện…" />;
  if (result.failed)
    return (
      <p role="alert" className="text-error">
        Chưa thể tải truyện. Vui lòng tải lại trang.
      </p>
    );
  if (!result.story || (chapterSlug && !result.chapter))
    return <p>Không tìm thấy truyện hoặc chương.</p>;
  if (result.chapter)
    return (
      <StoryReaderView
        key={`${slug}/${chapterSlug}/${result.chapter.segments.length}`}
        story={result.story}
        chapter={result.chapter}
        initialProgress={result.progress}
      />
    );
  return <StoryDetailView story={result.story} progress={result.progress} />;
}
