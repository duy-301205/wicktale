import { useEffect, type RefObject } from "react";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { heardMilliseconds, type PlaybackSample } from "../utils/listeningTime";

const REPORT_INTERVAL = 15000;

export function useListeningTime(
  audioRef: RefObject<HTMLAudioElement | null>,
  chapterAudioUrl: string | undefined,
) {
  const userId = useAuthStore((state) => state.user?.id);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !chapterAudioUrl || !userId) return;

    const sessionId = crypto.randomUUID();
    const endpoint = new URL(
      `/v1/me/listening-sessions/${sessionId}`,
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
    );
    let previous: PlaybackSample | undefined;
    let elapsed = 0;
    let requested = 0;
    let cachedToken = "";
    const isSameUser = () => useAuthStore.getState().user?.id === userId;

    void getAccessToken().then(
      (token) => {
        if (isSameUser()) cachedToken = token;
      },
      () => {
        cachedToken = "";
      },
    );

    const flush = (keepalive = false) => {
      const elapsedMs = Math.floor(elapsed);
      if (elapsedMs <= requested || !isSameUser()) return;
      requested = elapsedMs;
      const token =
        keepalive && cachedToken
          ? Promise.resolve(cachedToken)
          : getAccessToken();
      void token
        .then(async (accessToken) => {
          if (!isSameUser()) return;
          cachedToken = accessToken;
          const result = await fetch(endpoint, {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ elapsed_ms: elapsedMs }),
            keepalive: true,
          });
          if (!result.ok)
            throw new Error(`Listening stats HTTP ${result.status}`);
        })
        .catch(() => {
          if (requested === elapsedMs) requested = 0;
        });
    };

    const sample = () => {
      if (audio.seeking || audio.muted || audio.volume === 0) {
        previous = undefined;
        return;
      }
      const current = { position: audio.currentTime, time: performance.now() };
      if (previous)
        elapsed += heardMilliseconds(previous, current, audio.playbackRate);
      previous = current;
    };
    const reset = () => {
      previous = undefined;
    };
    const update = () => {
      if (!audio.paused) sample();
    };
    const stop = () => {
      if (previous) sample();
      reset();
      flush();
    };
    const flushOnPageHide = () => {
      if (previous) sample();
      flush(true);
    };
    const flushWhenHidden = () => {
      if (document.hidden) flushOnPageHide();
    };

    audio.addEventListener("playing", sample);
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("seeking", reset);
    audio.addEventListener("ratechange", reset);
    audio.addEventListener("volumechange", reset);
    audio.addEventListener("waiting", stop);
    audio.addEventListener("pause", stop);
    audio.addEventListener("ended", stop);
    const timer = window.setInterval(() => flush(), REPORT_INTERVAL);
    window.addEventListener("pagehide", flushOnPageHide);
    document.addEventListener("visibilitychange", flushWhenHidden);

    return () => {
      audio.removeEventListener("playing", sample);
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("seeking", reset);
      audio.removeEventListener("ratechange", reset);
      audio.removeEventListener("volumechange", reset);
      audio.removeEventListener("waiting", stop);
      audio.removeEventListener("pause", stop);
      audio.removeEventListener("ended", stop);
      window.clearInterval(timer);
      window.removeEventListener("pagehide", flushOnPageHide);
      document.removeEventListener("visibilitychange", flushWhenHidden);
      flush(true);
    };
  }, [audioRef, chapterAudioUrl, userId]);
}
