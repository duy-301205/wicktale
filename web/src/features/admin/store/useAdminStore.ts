import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RightsType, StoryMood } from "@/features/stories";
import type { ParsedSyncSegment } from "../utils/storyDraftUtils";

export type AdminStoryStatus = "draft" | "published" | "hidden";
export type AdminMood = StoryMood | "classic" | "drama";

export interface StoryDraft {
  readonly editingId: string | null;
  readonly step: 1 | 2 | 3 | 4;
  readonly slug: string;
  readonly title: string;
  readonly author: string;
  readonly mood: AdminMood;
  readonly genreId: string;
  readonly summary: string;
  readonly translator: string;
  readonly coverUrl: string;
  readonly coverFileName?: string;
  readonly coverKey: string | null;
  readonly coverNote: string;
  readonly rightsType: RightsType;
  readonly sourceNote: string;
  readonly chapterTitle: string;
  readonly chapterSlug: string;
  readonly chapterNumber: number;
  readonly rawContent: string;
  readonly audioKey: string | null;
  readonly syncKey: string | null;
  readonly duration: number;
  readonly voice: string | null;
  readonly isSyntheticVoice: boolean;
  readonly originalSegments: readonly ParsedSyncSegment[];
  readonly audioFileName: string;
  readonly syncFileName: string;
  readonly syncRawJson: string;
  readonly sampleSync: boolean;
  readonly readOnly: boolean;
}

export function createEmptyDraft(): StoryDraft {
  return {
    editingId: null,
    step: 1,
    slug: "",
    title: "",
    author: "Wicktale Studio",
    mood: "folk",
    genreId: "doi-thuong",
    summary: "",
    translator: "",
    coverUrl: "/covers/ngon-den-duoi-hien-mua.jpg",
    coverKey: null,
    coverNote: "Ảnh minh họa tạo riêng cho Wicktale Studio.",
    rightsType: "original",
    sourceNote: "",
    chapterTitle: "Chương 1: Mở đầu",
    chapterSlug: "chuong-1",
    chapterNumber: 1,
    rawContent: "",
    audioKey: null,
    syncKey: null,
    duration: 0,
    voice: null,
    isSyntheticVoice: false,
    originalSegments: [],
    audioFileName: "",
    syncFileName: "",
    syncRawJson: "",
    sampleSync: false,
    readOnly: false,
  };
}

interface AdminState {
  readonly draft: StoryDraft;
  readonly audioFile: File | null;
  readonly coverFile: File | null;
  readonly updateDraft: (patch: Partial<StoryDraft>) => void;
  readonly setAudioFile: (file: File | null) => void;
  readonly setCoverFile: (file: File | null) => void;
  readonly replaceDraft: (draft: StoryDraft) => void;
  readonly resetDraft: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      draft: createEmptyDraft(),
      audioFile: null,
      coverFile: null,
      updateDraft: (patch) =>
        set((state) => ({ draft: { ...state.draft, ...patch } })),
      setAudioFile: (audioFile) => set({ audioFile }),
      setCoverFile: (coverFile) => set({ coverFile }),
      replaceDraft: (draft) => set({ draft, audioFile: null, coverFile: null }),
      resetDraft: () => get().replaceDraft(createEmptyDraft()),
    }),
    {
      name: "wicktale-admin-mock",
      version: 1,
      partialize: (state) => ({ draft: state.draft }),
      migrate: (stored) => {
        const previous = stored as { draft?: Partial<StoryDraft> } | undefined;
        return {
          draft: {
            ...createEmptyDraft(),
            ...previous?.draft,
            editingId: null,
            sampleSync: true,
          },
        };
      },
    },
  ),
);
