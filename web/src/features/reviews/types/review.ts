import type { SyncSegment } from "@/features/stories";

export interface BookReviewSummary {
  readonly id: string;
  readonly slug: string;
  readonly bookTitle: string;
  readonly bookAuthor: string;
  readonly reviewTitle: string;
  readonly summary: string;
  readonly durationSeconds: number;
  readonly durationLabel: string;
  readonly voice: string | null;
  readonly isSyntheticVoice: boolean;
  readonly hasAudio: boolean;
  readonly coverUrl: string | null;
  readonly viewsCount: number;
  readonly commentsCount: number;
  readonly publishedAt: string | null;
}

export interface BookReviewDetail extends BookReviewSummary {
  readonly whoIsItFor: string;
  readonly segments: readonly SyncSegment[];
  readonly affiliateUrl: string | null;
  readonly affiliateLabel: string | null;
}

export interface BookReviewMedia {
  readonly audioUrl: string | null;
  readonly syncUrl: string | null;
}
