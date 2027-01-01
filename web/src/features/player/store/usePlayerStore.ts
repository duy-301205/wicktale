import { create } from "zustand";

export type ListeningMode = "read" | "listen" | "sync";

export interface PlayerTrack {
  readonly storyId: string;
  readonly storySlug?: string;
  readonly title: string;
  readonly chapterTitle: string;
  readonly chapterSlug?: string;
  readonly rightsLabel: string;
  readonly durationLabel: string;
  readonly durationSeconds?: number;
  readonly audioUrl?: string;
  readonly startTime?: number;
  readonly isSyntheticVoice: boolean;
}

interface PlayerState {
  readonly currentTrack: PlayerTrack | null;
  readonly isPlaying: boolean;
  readonly mode: ListeningMode;
  readonly playbackRate: number;
  readonly sleepTimerMinutes: number | null;
  readonly sleepTimerEndsAt: number | null;
  readonly selectTrack: (track: PlayerTrack, autoPlay?: boolean) => void;
  readonly togglePlay: () => void;
  readonly pausePlayback: () => void;
  readonly clearTrack: () => void;
  readonly setMode: (mode: ListeningMode) => void;
  readonly cyclePlaybackRate: () => void;
  readonly setSleepTimerMinutes: (minutes: number | null) => void;
}

const SPEED_OPTIONS = [0.8, 1, 1.25, 1.5] as const;

export const usePlayerStore = create<PlayerState>((set) => ({
  currentTrack: null,
  isPlaying: false,
  mode: "sync",
  playbackRate: 1,
  sleepTimerMinutes: null,
  sleepTimerEndsAt: null,
  selectTrack: (track, autoPlay = true) =>
    set({
      currentTrack: track,
      isPlaying: autoPlay,
    }),
  togglePlay: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
    })),
  pausePlayback: () => set({ isPlaying: false }),
  clearTrack: () =>
    set({
      currentTrack: null,
      isPlaying: false,
    }),
  setMode: (mode) => set({ mode }),
  cyclePlaybackRate: () =>
    set((state) => {
      const idx = SPEED_OPTIONS.indexOf(
        state.playbackRate as (typeof SPEED_OPTIONS)[number],
      );
      const nextRate = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length] ?? 1;
      return { playbackRate: nextRate };
    }),
  setSleepTimerMinutes: (minutes) =>
    set({
      sleepTimerMinutes: minutes,
      sleepTimerEndsAt:
        minutes !== null ? Date.now() + minutes * 60 * 1000 : null,
    }),
}));
