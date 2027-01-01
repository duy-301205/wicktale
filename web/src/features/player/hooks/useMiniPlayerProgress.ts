import { useEffect, useRef } from "react";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { type PlayerTrack, usePlayerStore } from "../store/usePlayerStore";
import { getPlaybackTime } from "../utils/playbackClock";

const PROGRESS_INTERVAL_MS = 5000;

export function useMiniPlayerProgress(
  track: PlayerTrack | null,
  isPlaying: boolean,
  isReaderRoute: boolean,
) {
  const userId = useAuthStore((state) => state.user?.id);
  const lastSignatureRef = useRef("");

  useEffect(() => {
    const storySlug = track?.storySlug;
    const chapterSlug = track?.chapterSlug;
    const audioUrl = track?.audioUrl;
    if (isReaderRoute || !userId || !storySlug || !chapterSlug || !audioUrl) {
      return;
    }

    const duration = track.durationSeconds ?? 0;
    const endpoint = new URL(
      `/v1/me/progress/${encodeURIComponent(storySlug)}`,
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
    );

    const flush = () => {
      if (useAuthStore.getState().user?.id !== userId) return;
      const rawSeconds = getPlaybackTime();
      const positionSeconds =
        duration > 0
          ? Math.min(duration, Math.max(0, Math.round(rawSeconds * 100) / 100))
          : Math.max(0, Math.round(rawSeconds * 100) / 100);
      if (positionSeconds <= 0) return;

      const body = {
        chapter_slug: chapterSlug,
        segment_id: null,
        position_seconds: positionSeconds,
        completed: duration > 0 && positionSeconds >= duration,
      };
      const signature = JSON.stringify(body);
      if (signature === lastSignatureRef.current) return;
      lastSignatureRef.current = signature;

      void getAccessToken()
        .then(async (token) => {
          if (useAuthStore.getState().user?.id !== userId) return;
          const res = await fetch(endpoint, {
            method: "PUT",
            keepalive: true,
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          });
          if (!res.ok) throw new Error(`Progress HTTP ${res.status}`);
          window.dispatchEvent(new CustomEvent("wicktale:progress-saved"));
        })
        .catch(() => {
          if (lastSignatureRef.current === signature) {
            lastSignatureRef.current = "";
          }
        });
    };

    const unsubscribe = usePlayerStore.subscribe((state, prev) => {
      if (prev.isPlaying && !state.isPlaying) {
        flush();
      }
    });

    const interval = isPlaying
      ? window.setInterval(flush, PROGRESS_INTERVAL_MS)
      : 0;

    window.addEventListener("pagehide", flush);
    return () => {
      if (isPlaying) flush();
      window.removeEventListener("pagehide", flush);
      if (interval) window.clearInterval(interval);
      unsubscribe();
    };
  }, [
    isPlaying,
    isReaderRoute,
    track?.audioUrl,
    track?.chapterSlug,
    track?.durationSeconds,
    track?.storySlug,
    userId,
  ]);
}
