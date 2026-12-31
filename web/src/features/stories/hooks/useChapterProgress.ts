import { useCallback, useEffect, useRef, useState } from "react";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { getPlaybackTime, usePlayerStore } from "@/features/player";
import type { Story, StoryChapter } from "../types/story";
import { writeProgress, type ReadingProgress } from "../utils/readingApi";
import { findActiveSegmentIndex } from "../utils/syncUtils";

export function useChapterProgress(
  story: Story,
  chapter: StoryChapter,
  initial: ReadingProgress | null | undefined,
) {
  const userId = useAuthStore((state) => state.user?.id);
  const enabled = Boolean(userId);
  const lastChapter = story.chapters.at(-1)?.slug === chapter.slug;
  const completed = useRef(initial?.completed ?? false);
  const latest = useRef("");
  const queue = useRef(Promise.resolve());
  const mounted = useRef(false);
  const [failed, setFailed] = useState(false);
  const [markedCompleted, setMarkedCompleted] = useState(
    initial?.completed ?? false,
  );
  const isCompleted = Boolean(initial?.completed) || markedCompleted;

  useEffect(() => {
    if (initial?.completed) {
      completed.current = true;
    }
  }, [initial?.completed]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const save = useCallback(
    (seconds: number, segmentId: string | null, finish = false) => {
      if (!enabled) return;
      const positionSeconds = Math.min(
        chapter.durationSeconds,
        Math.max(0, Math.round(seconds * 100) / 100),
      );
      completed.current ||= lastChapter && finish;
      const payload = {
        positionSeconds,
        segmentId,
        completed: completed.current,
      };
      const signature = JSON.stringify(payload);
      if (signature === latest.current) return;
      latest.current = signature;
      queue.current = queue.current.then(async () => {
        if (useAuthStore.getState().user?.id !== userId) return;
        try {
          const token = await getAccessToken();
          if (useAuthStore.getState().user?.id !== userId) return;
          await writeProgress(story.slug, chapter.slug, payload, token);
          if (mounted.current) {
            setFailed(false);
            setMarkedCompleted(payload.completed);
          }
        } catch {
          if (latest.current === signature) latest.current = "";
          if (mounted.current) setFailed(true);
        }
      });
    },
    [
      chapter.durationSeconds,
      chapter.slug,
      enabled,
      lastChapter,
      story.slug,
      userId,
    ],
  );

  useEffect(() => {
    if (!enabled) return;
    const playingThisChapter = (
      state: ReturnType<typeof usePlayerStore.getState>,
    ) =>
      state.isPlaying &&
      state.currentTrack?.storyId === story.id &&
      state.currentTrack.chapterSlug === chapter.slug &&
      Boolean(state.currentTrack.audioUrl);

    const savePlayback = () => {
      const seconds = getPlaybackTime();
      const segment =
        chapter.segments[findActiveSegmentIndex(chapter.segments, seconds)];
      save(
        seconds,
        segment?.id ?? null,
        chapter.durationSeconds > 0 && seconds >= chapter.durationSeconds,
      );
    };
    const unsubscribe = usePlayerStore.subscribe((state, previous) => {
      if (playingThisChapter(previous) && !playingThisChapter(state))
        savePlayback();
    });
    const interval = window.setInterval(() => {
      if (playingThisChapter(usePlayerStore.getState())) savePlayback();
    }, 5000);
    const onPageHide = () => {
      if (playingThisChapter(usePlayerStore.getState())) savePlayback();
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      onPageHide();
      window.removeEventListener("pagehide", onPageHide);
      window.clearInterval(interval);
      unsubscribe();
    };
  }, [chapter, enabled, save, story.id]);

  return { save, failed, isCompleted };
}
