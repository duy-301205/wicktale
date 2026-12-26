import {
  getAllMockStories,
  type GenreId,
  type MockStory,
  type StoryMood,
} from "@/features/stories";

export type GenreCategory = "all" | GenreId;

export const GENRE_FILTERS: readonly {
  readonly id: GenreCategory;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả thể loại" },
  { id: "doi-thuong", label: "Đời thường" },
  { id: "trinh-tham", label: "Trinh thám" },
  { id: "tam-ly", label: "Tâm lý" },
];

export interface CatalogStory {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly author: string;
  readonly genreId: GenreId;
  readonly genreLabel: string;
  readonly mood: StoryMood;
  readonly rightsLabel: string;
  readonly chapterCountLabel: string;
  readonly durationLabel: string;
  readonly summary: string;
  readonly coverUrl: string;
  readonly viewsCount: number;
  readonly commentsCount: number;
  readonly isSyntheticVoice: boolean;
}

export function getCatalogStories(
  stories: readonly MockStory[] = getAllMockStories(),
): readonly CatalogStory[] {
  return stories.map((story) => ({
    id: story.id,
    slug: story.slug,
    title: story.title,
    author: story.author,
    genreId: story.genreId,
    genreLabel: story.genreLabel,
    mood: story.mood,
    rightsLabel: story.rightsLabel,
    chapterCountLabel: story.fromApi ? "" : `${story.chapters.length} chương`,
    durationLabel: story.fromApi ? "" : story.totalDurationLabel,
    summary: story.summary,
    coverUrl: story.coverUrl,
    viewsCount: story.viewsCount,
    commentsCount: story.commentsCount,
    isSyntheticVoice: story.chapters.some(
      (chapter) => chapter.isSyntheticVoice,
    ),
  }));
}
