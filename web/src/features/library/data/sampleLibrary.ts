import {
  getAllMockStories,
  type MockStory,
  type RightsType,
} from "@/features/stories";

export type LibraryStatus = "reading" | "saved" | "completed";

export interface LibraryStory {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly genreLabel: string;
  readonly rightsType: RightsType;
  readonly rightsLabel: string;
  readonly chapterTitle: string;
  readonly progressPercent: number;
  readonly durationLabel: string;
  readonly coverUrl: string;
  readonly status: LibraryStatus;
  readonly isSyntheticVoice: boolean;
}

export type LibraryTab = "all" | LibraryStatus;

export const LIBRARY_TABS: readonly {
  readonly id: LibraryTab;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả" },
  { id: "reading", label: "Đang đọc & nghe" },
  { id: "saved", label: "Đã lưu" },
  { id: "completed", label: "Đã hoàn thành" },
];

function toLibraryStory(
  story: MockStory,
  options: {
    readonly chapterIndex: number;
    readonly progressPercent: number;
    readonly status: LibraryStatus;
  }
): LibraryStory {
  const chapter = story.chapters[options.chapterIndex] ?? story.chapters[0];

  return {
    id: story.id,
    title: story.title,
    author: story.author,
    genreLabel: story.genreLabel,
    rightsType: story.rightsType,
    rightsLabel: story.rightsLabel,
    chapterTitle: chapter?.title ?? `${story.chapters.length} chương`,
    progressPercent: options.progressPercent,
    durationLabel: story.totalDurationLabel,
    coverUrl: story.coverUrl,
    status: options.status,
    isSyntheticVoice: chapter?.isSyntheticVoice ?? true,
  };
}

const ALL_MOCK_STORIES = getAllMockStories();

export const INITIAL_LIBRARY_STORIES: readonly LibraryStory[] = [
  toLibraryStory(ALL_MOCK_STORIES[0], {
    chapterIndex: 1,
    progressPercent: 45,
    status: "reading",
  }),
  toLibraryStory(ALL_MOCK_STORIES[1], {
    chapterIndex: 1,
    progressPercent: 62,
    status: "reading",
  }),
  toLibraryStory(ALL_MOCK_STORIES[2], {
    chapterIndex: 1,
    progressPercent: 100,
    status: "completed",
  }),
];
