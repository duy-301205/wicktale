import type { GenreId, StoryClassification } from "./classification";
export type { GenreId } from "./classification";

export type StoryMood = "folk" | "noir" | "horror";

export type RightsType = "public_domain" | "original" | "licensed";

export interface SyncSegment {
  readonly id: string;
  readonly text: string;
  readonly startTime: number;
  readonly endTime: number;
}

export interface StoryChapter {
  readonly id: string;
  readonly slug: string;
  readonly number: number;
  readonly title: string;
  readonly durationSeconds: number;
  readonly durationLabel: string;
  readonly voice: string;
  readonly isSyntheticVoice: boolean;
  readonly segments: readonly SyncSegment[];
}

export interface StoryComment {
  readonly id: string;
  readonly authorName: string;
  readonly createdAtLabel: string;
  readonly content: string;
}

export interface MockStory extends Partial<StoryClassification> {
  readonly fromApi?: boolean;
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly author: string;
  readonly genreId: GenreId;
  readonly genreLabel: string;
  readonly mood: StoryMood;
  readonly rightsType: RightsType;
  readonly rightsLabel: string;
  readonly sourceNote: string;
  readonly translator?: string;
  readonly summary: string;
  readonly coverUrl: string;
  readonly coverNote: string;
  readonly viewsCount: number;
  readonly commentsCount: number;
  readonly comments: readonly StoryComment[];
  readonly totalDurationLabel: string;
  readonly chapters: readonly StoryChapter[];
}
