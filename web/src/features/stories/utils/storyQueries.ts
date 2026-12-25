import { MOCK_STORIES } from "../data/mockStories";
import type { MockStory, StoryChapter } from "../types/story";

export function getAllMockStories(): readonly MockStory[] {
  return MOCK_STORIES;
}

export function getStoryBySlug(slug: string): MockStory | undefined {
  return MOCK_STORIES.find((story) => story.slug === slug);
}

export function getChapterBySlug(
  storySlug: string,
  chapterSlug: string
): { readonly story: MockStory; readonly chapter: StoryChapter } | undefined {
  const story = getStoryBySlug(storySlug);
  if (!story) {
    return undefined;
  }

  const chapter = story.chapters.find((item) => item.slug === chapterSlug);
  if (!chapter) {
    return undefined;
  }

  return { story, chapter };
}
