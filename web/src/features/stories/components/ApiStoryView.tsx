"use client";

import { useEffect, useState } from "react";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { WicktaleLoader } from "@/features/layout";
import type { Story, StoryChapter } from "../types/story";
import {
  getCachedChapter,
  getCachedStory,
  loadChapter,
  loadStory,
  recordStoryView,
} from "../utils/storyApi";
import { readProgress, type ReadingProgress } from "../utils/readingApi";
import { StoryDetailView } from "./StoryDetailView";
import { StoryReaderView } from "./StoryReaderView";

export function ApiStoryView({
  slug,
  chapterSlug,
}: {
  slug: string;
  chapterSlug?: string;
}) {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hasHydrated);
  const [result, setResult] = useState<
    | {
        story: Story | null;
        chapter?: StoryChapter;
        progress?: ReadingProgress | null;
        failed?: boolean;
      }
    | undefined
  >(() => {
    const cachedStory = getCachedStory(slug);
    const cachedChapter = chapterSlug
      ? getCachedChapter(slug, chapterSlug)
      : undefined;
    if (cachedStory && (!chapterSlug || cachedChapter)) {
      return { story: cachedStory, chapter: cachedChapter };
    }
    return undefined;
  });
  const userId = user?.id;
  const canRecordView =
    result?.story?.slug === slug &&
    (!chapterSlug || (hydrated && Boolean(userId && result.chapter)));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const load = async () => {
      const story = await loadStory(slug, signal);
      const summary = story?.chapters.find(
        (chapter) => chapter.slug === chapterSlug,
      );
      let chapter = summary;
      let progress: ReadingProgress | null = null;
      if (story && userId) {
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
  }, [slug, chapterSlug, userId]);

  useEffect(() => {
    if (!canRecordView) return;
    const controller = new AbortController();
    void recordStoryView(slug, controller.signal).then(
      (viewsCount) => {
        if (viewsCount === undefined || controller.signal.aborted) return;
        setResult((current) =>
          current?.story?.slug === slug
            ? { ...current, story: { ...current.story, viewsCount } }
            : current,
        );
      },
      () => {
        // Keep the count from the catalog if the visit could not be recorded.
      },
    );
    return () => controller.abort();
  }, [slug, canRecordView]);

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
  return (
    <StoryDetailView
      key={slug}
      story={result.story}
      progress={result.progress}
    />
  );
}
