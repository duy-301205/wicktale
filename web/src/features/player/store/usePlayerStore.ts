import { create } from "zustand";

export type ListeningMode = "read" | "listen" | "sync";

export interface PlayerTrack {
  readonly storyId: string;
  readonly title: string;
  readonly chapterTitle: string;
  readonly rightsLabel: string;
  readonly durationLabel: string;
  readonly isSyntheticVoice: boolean;
}

interface PlayerState {
  readonly currentTrack: PlayerTrack | null;
  readonly isPlaying: boolean;
  readonly mode: ListeningMode;
  readonly sleepTimerMinutes: number | null;
  readonly selectTrack: (track: PlayerTrack, autoPlay?: boolean) => void;
  readonly togglePlay: () => void;
  readonly clearTrack: () => void;
  readonly setMode: (mode: ListeningMode) => void;
  readonly setSleepTimerMinutes: (minutes: number | null) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  currentTrack: null,
  isPlaying: false,
  mode: "sync",
  sleepTimerMinutes: 30,
  selectTrack: (track, autoPlay = true) =>
    set({
      currentTrack: track,
      isPlaying: autoPlay,
    }),
  togglePlay: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
    })),
  clearTrack: () =>
    set({
      currentTrack: null,
      isPlaying: false,
    }),
  setMode: (mode) => set({ mode }),
  setSleepTimerMinutes: (minutes) => set({ sleepTimerMinutes: minutes }),
}));
