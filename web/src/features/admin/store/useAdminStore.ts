import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  MOCK_STORIES,
  type RightsType,
  type StoryMood,
} from "@/features/stories";

export type AdminStoryStatus = "draft" | "published" | "hidden";

export interface AdminStoryRecord {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly author: string;
  readonly mood: StoryMood;
  readonly rightsType: RightsType;
  readonly sourceNote: string;
  readonly coverUrl: string;
  readonly chapterTitle: string;
  readonly rawContent: string;
  readonly hasAudio: boolean;
  readonly audioFileName?: string;
  readonly syncFileName?: string;
  readonly status: AdminStoryStatus;
  readonly updatedAtLabel: string;
  readonly updatedBy: string;
}

export interface StoryDraft {
  readonly editingId: string | null;
  readonly step: 1 | 2 | 3 | 4;
  readonly title: string;
  readonly author: string;
  readonly mood: StoryMood;
  readonly coverUrl: string;
  readonly rightsType: RightsType;
  readonly sourceNote: string;
  readonly chapterTitle: string;
  readonly rawContent: string;
  readonly audioFileName: string;
  readonly audioPreviewUrl: string;
  readonly syncFileName: string;
  readonly syncRawJson: string;
}

function createEmptyDraft(): StoryDraft {
  return {
    editingId: null,
    step: 1,
    title: "",
    author: "Wicktale Studio",
    mood: "folk",
    coverUrl: "/covers/ngon-den-duoi-hien-mua.jpg",
    rightsType: "original",
    sourceNote: "",
    chapterTitle: "Chương 1: Mở đầu",
    rawContent: "",
    audioFileName: "",
    audioPreviewUrl: "",
    syncFileName: "",
    syncRawJson: "",
  };
}

function slugifyTitle(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `truyen-${Date.now()}`
  );
}

const INITIAL_ADMIN_STORIES: readonly AdminStoryRecord[] = [
  ...MOCK_STORIES.map((story) => ({
    id: story.id,
    slug: story.slug,
    title: story.title,
    author: story.author,
    mood: story.mood,
    rightsType: story.rightsType,
    sourceNote: story.sourceNote,
    coverUrl: story.coverUrl,
    chapterTitle: story.chapters[0]?.title ?? "Chương 1",
    rawContent:
      story.chapters[0]?.segments.map((s) => s.text).join("\n\n") ?? "",
    hasAudio: true,
    audioFileName: `${story.slug}-01.mp3`,
    syncFileName: "sync.json",
    status: "published" as const,
    updatedAtLabel: "Hôm nay",
    updatedBy: "Quản trị viên",
  })),
  {
    id: "ban-nhap-dem-trang",
    slug: "ban-nhap-dem-trang",
    title: "Bản Nháp Đêm Trăng Ven Sông",
    author: "Wicktale Studio",
    mood: "folk",
    rightsType: "original",
    sourceNote: "Tự biên soạn",
    coverUrl: "/covers/ngon-den-duoi-hien-mua.jpg",
    chapterTitle: "Chương 1: Bến đò khuya",
    rawContent:
      "Ánh trăng rọi xuống mặt sông lăn tăn gợn sóng.\n\nCon đò nhỏ neo cạnh bụi tre già khẽ lay theo gió đêm.",
    hasAudio: false,
    status: "draft",
    updatedAtLabel: "Vừa lưu nháp",
    updatedBy: "Quản trị viên",
  },
];

interface AdminState {
  readonly stories: readonly AdminStoryRecord[];
  readonly draft: StoryDraft;
  readonly updateDraft: (patch: Partial<StoryDraft>) => void;
  readonly resetDraft: () => void;
  readonly loadStoryToDraft: (storyId: string) => void;
  readonly setStoryStatus: (
    storyId: string,
    status: AdminStoryStatus,
    actorName: string
  ) => void;
  readonly publishDraft: (actorName: string) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      stories: INITIAL_ADMIN_STORIES,
      draft: createEmptyDraft(),
      updateDraft: (patch) =>
        set((state) => ({
          draft: { ...state.draft, ...patch },
        })),
      resetDraft: () => set({ draft: createEmptyDraft() }),
      loadStoryToDraft: (storyId) => {
        const found = get().stories.find((item) => item.id === storyId);
        if (!found) {
          return;
        }
        set({
          draft: {
            editingId: found.id,
            step: 1,
            title: found.title,
            author: found.author,
            mood: found.mood,
            coverUrl: found.coverUrl,
            rightsType: found.rightsType,
            sourceNote: found.sourceNote,
            chapterTitle: found.chapterTitle,
            rawContent: found.rawContent,
            audioFileName: found.audioFileName ?? "",
            audioPreviewUrl: "",
            syncFileName: found.syncFileName ?? "",
            syncRawJson: "",
          },
        });
      },
      setStoryStatus: (storyId, status, actorName) =>
        set((state) => ({
          stories: state.stories.map((item) =>
            item.id === storyId
              ? {
                  ...item,
                  status,
                  updatedAtLabel: "Vừa cập nhật",
                  updatedBy: actorName,
                }
              : item
          ),
        })),
      publishDraft: (actorName) =>
        set((state) => {
          const { draft } = state;
          const nowId = draft.editingId ?? slugifyTitle(draft.title);
          const record: AdminStoryRecord = {
            id: nowId,
            slug: nowId,
            title: draft.title.trim() || "Truyện mới",
            author: draft.author.trim() || "Wicktale Studio",
            mood: draft.mood,
            rightsType: draft.rightsType,
            sourceNote: draft.sourceNote.trim(),
            coverUrl: draft.coverUrl.trim() || "/covers/ngon-den-duoi-hien-mua.jpg",
            chapterTitle: draft.chapterTitle.trim() || "Chương 1",
            rawContent: draft.rawContent,
            hasAudio: Boolean(draft.audioFileName && draft.syncFileName),
            audioFileName: draft.audioFileName || undefined,
            syncFileName: draft.syncFileName || undefined,
            status: "published",
            updatedAtLabel: "Vừa xuất bản",
            updatedBy: actorName,
          };

          const exists = state.stories.some((item) => item.id === nowId);
          const nextStories = exists
            ? state.stories.map((item) => (item.id === nowId ? record : item))
            : [record, ...state.stories];

          return {
            stories: nextStories,
            draft: createEmptyDraft(),
          };
        }),
    }),
    {
      name: "wicktale-admin-mock",
      partialize: (state) => ({
        stories: state.stories,
        draft: {
          ...state.draft,
          audioPreviewUrl: "",
        },
      }),
    }
  )
);
