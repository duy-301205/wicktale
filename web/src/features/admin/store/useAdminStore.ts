import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  RightsType,
  StoryClassification,
  StoryMood,
} from "@/features/stories";
import type { ParsedSyncSegment } from "../utils/storyDraftUtils";

export type AdminStoryStatus = "draft" | "published" | "hidden";
export type AdminMood = StoryMood | "classic" | "drama";

export interface ChapterDraft {
  readonly number: number;
  readonly slug: string;
  readonly title: string;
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

export interface StoryDraft extends Pick<
  StoryClassification,
  "format" | "origin"
> {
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
  readonly activeChapterIndex: number;
  readonly chapters: readonly ChapterDraft[];
}

export function createEmptyChapter(number = 1): ChapterDraft {
  return {
    number,
    slug: `chuong-${number}`,
    title: number === 1 ? "Chương 1: Mở đầu" : `Chương ${number}`,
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

export function createEmptyDraft(): StoryDraft {
  return {
    editingId: null,
    step: 1,
    slug: "",
    title: "",
    author: "Wicktale Studio",
    mood: "folk",
    genreId: "doi-thuong",
    format: null,
    origin: null,
    summary: "",
    translator: "",
    coverUrl: "/covers/ngon-den-duoi-hien-mua.jpg",
    coverKey: null,
    coverNote: "Ảnh minh họa tạo riêng cho Wicktale Studio.",
    rightsType: "original",
    sourceNote: "",
    activeChapterIndex: 0,
    chapters: [createEmptyChapter(1)],
  };
}

interface AdminState {
  readonly draft: StoryDraft;
  readonly chapterAudioFiles: Readonly<Record<number, File | null>>;
  readonly coverFile: File | null;
  readonly updateDraft: (patch: Partial<StoryDraft>) => void;
  readonly setActiveChapter: (index: number) => void;
  readonly addChapter: () => void;
  readonly removeChapter: (index: number) => void;
  readonly updateActiveChapter: (patch: Partial<ChapterDraft>) => void;
  readonly setChapterAudioFile: (
    chapterNumber: number,
    file: File | null,
  ) => void;
  readonly setCoverFile: (file: File | null) => void;
  readonly replaceDraft: (draft: StoryDraft) => void;
  readonly resetDraft: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      draft: createEmptyDraft(),
      chapterAudioFiles: {},
      coverFile: null,
      updateDraft: (patch) =>
        set((state) => ({ draft: { ...state.draft, ...patch } })),
      setActiveChapter: (index) =>
        set((state) => ({
          draft: {
            ...state.draft,
            activeChapterIndex: Math.max(
              0,
              Math.min(state.draft.chapters.length - 1, index),
            ),
          },
        })),
      addChapter: () =>
        set((state) => {
          const maxNum = state.draft.chapters.reduce(
            (max, ch) => Math.max(max, ch.number),
            0,
          );
          const nextChapter = createEmptyChapter(maxNum + 1);
          const nextChapters = [...state.draft.chapters, nextChapter];
          return {
            draft: {
              ...state.draft,
              chapters: nextChapters,
              activeChapterIndex: nextChapters.length - 1,
            },
          };
        }),
      removeChapter: (index) =>
        set((state) => {
          if (state.draft.chapters.length <= 1) {
            return state;
          }
          const target = state.draft.chapters[index];
          const nextChapters = state.draft.chapters.filter(
            (_, idx) => idx !== index,
          );
          const nextIndex = Math.min(
            state.draft.activeChapterIndex,
            nextChapters.length - 1,
          );
          const nextAudioFiles = { ...state.chapterAudioFiles };
          if (target) {
            delete nextAudioFiles[target.number];
          }
          return {
            chapterAudioFiles: nextAudioFiles,
            draft: {
              ...state.draft,
              chapters: nextChapters,
              activeChapterIndex: Math.max(0, nextIndex),
            },
          };
        }),
      updateActiveChapter: (patch) =>
        set((state) => {
          const index = state.draft.activeChapterIndex;
          const nextChapters = state.draft.chapters.map((chapter, idx) =>
            idx === index ? { ...chapter, ...patch } : chapter,
          );
          return {
            draft: { ...state.draft, chapters: nextChapters },
          };
        }),
      setChapterAudioFile: (chapterNumber, file) =>
        set((state) => ({
          chapterAudioFiles: {
            ...state.chapterAudioFiles,
            [chapterNumber]: file,
          },
        })),
      setCoverFile: (coverFile) => set({ coverFile }),
      replaceDraft: (draft) =>
        set({ draft, chapterAudioFiles: {}, coverFile: null }),
      resetDraft: () => get().replaceDraft(createEmptyDraft()),
    }),
    {
      name: "wicktale-admin-mock",
      version: 3,
      partialize: (state) => ({ draft: state.draft }),
      migrate: (stored, version) => {
        const previous = stored as
          | {
              draft?: Partial<StoryDraft> &
                Partial<
                  ChapterDraft & {
                    chapterTitle?: string;
                    chapterSlug?: string;
                    chapterNumber?: number;
                  }
                >;
            }
          | undefined;
        const old = previous?.draft;
        const base = createEmptyDraft();
        if (old?.chapters && old.chapters.length > 0) {
          if (version >= 2) return { draft: { ...base, ...old } };
          return {
            draft: {
              ...base,
              ...old,
              editingId: null,
              chapters: old.chapters.map((ch) => ({
                ...ch,
                sampleSync: true,
              })),
            },
          };
        }
        const migratedChapter: ChapterDraft = {
          ...createEmptyChapter(old?.chapterNumber ?? 1),
          title: old?.chapterTitle ?? "Chương 1: Mở đầu",
          slug: old?.chapterSlug ?? "chuong-1",
          rawContent: old?.rawContent ?? "",
          sampleSync: true,
          readOnly: old?.readOnly ?? false,
        };
        return {
          draft: {
            ...base,
            title: old?.title ?? base.title,
            author: old?.author ?? base.author,
            mood: old?.mood ?? base.mood,
            genreId: old?.genreId ?? base.genreId,
            summary: old?.summary ?? base.summary,
            translator: old?.translator ?? base.translator,
            coverUrl: old?.coverUrl ?? base.coverUrl,
            coverNote: old?.coverNote ?? base.coverNote,
            rightsType: old?.rightsType ?? base.rightsType,
            sourceNote: old?.sourceNote ?? base.sourceNote,
            chapters: [migratedChapter],
          },
        };
      },
    },
  ),
);
