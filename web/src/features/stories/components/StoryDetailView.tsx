"use client";

import { StoryCover } from "./StoryCover";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Eye,
  Headphones,
  Lock,
  MessageSquare,
  Pause,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useAuthStore } from "@/features/auth";
import { usePlayerStore } from "@/features/player";
import type { MockStory, StoryChapter } from "../types/story";
import { formatLabels, originLabels } from "../types/classification";
import { StoryCommentsSection } from "./StoryCommentsSection";
import { LiveStoryComments } from "./LiveStoryComments";
import { StoryBookmarkButton } from "./StoryBookmarkButton";
import type { ReadingProgress } from "../utils/readingApi";

interface StoryDetailViewProps {
  readonly story: MockStory;
  readonly progress?: ReadingProgress | null;
}

export function StoryDetailView({ story, progress }: StoryDetailViewProps) {
  const router = useRouter();
  const { user, hasHydrated } = useAuthStore();
  const { currentTrack, isPlaying, selectTrack, togglePlay } = usePlayerStore();
  const isLoggedIn = hasHydrated && user !== null;
  const firstChapter = story.chapters[0];
  const resumeChapter =
    progress && !progress.completed
      ? story.chapters.find(
          (chapter) => chapter.number === progress.chapterNumber,
        )
      : undefined;
  const entryChapter = resumeChapter ?? firstChapter;

  const handlePlayChapter = (chapter: StoryChapter) => {
    if (story.fromApi) {
      router.push(`/doc/${story.slug}/${chapter.slug}`);
      return;
    }
    const isSameTrack =
      currentTrack?.storyId === story.id &&
      currentTrack?.chapterTitle === chapter.title;

    if (isSameTrack) {
      togglePlay();
      return;
    }

    selectTrack({
      storyId: story.id,
      title: story.title,
      chapterTitle: chapter.title,
      rightsLabel: story.rightsLabel,
      durationLabel: chapter.durationLabel,
      isSyntheticVoice: chapter.isSyntheticVoice,
    });
  };

  return (
    <div className="space-y-8">
      {/* Quay lại kho truyện */}
      <div>
        <Link
          href="/kham-pha"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
          <span>Quay lại Khám phá</span>
        </Link>
      </div>

      {/* Khối thông tin chi tiết truyện */}
      <section className="rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* Ảnh bìa lớn */}
          <div className="relative mx-auto h-72 w-52 shrink-0 overflow-hidden rounded-md border border-line bg-sage-soft shadow-[var(--shadow-float)] sm:mx-0">
            <StoryCover
              slug={story.slug}
              src={story.coverUrl}
              alt={`Bìa truyện ${story.title}`}
              fill
              priority
              sizes="208px"
              className="object-contain"
            />
          </div>

          {/* Thông tin & tóm tắt */}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <p className="text-sm font-medium text-sage">
              {[
                story.genreLabel,
                story.format && formatLabels[story.format],
                story.origin && originLabels[story.origin],
                story.rightsLabel,
                "Giọng đọc tổng hợp",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {story.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-ink-secondary">
                Tác giả: <span className="text-ink">{story.author}</span>
              </p>
              {(story.country ||
                story.publicationYear ||
                story.literaryPeriod) && (
                <p className="mt-1 text-sm text-ink-secondary">
                  {[story.country, story.publicationYear, story.literaryPeriod]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-sage" aria-hidden="true" />
                <span>{story.chapters.length} chương</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Clock className="h-4 w-4 text-sage" aria-hidden="true" />
                <span>Tổng thời lượng {story.totalDurationLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Eye className="h-4 w-4 text-sage" aria-hidden="true" />
                <span>{story.viewsCount} lượt xem</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <MessageSquare
                  className="h-4 w-4 text-sage"
                  aria-hidden="true"
                />
                {story.fromApi ? (
                  <a href="#comments" className="hover:underline">
                    Bình luận
                  </a>
                ) : (
                  <span>{story.comments.length} bình luận</span>
                )}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
              {story.summary}
            </p>

            {/* Nút hành động chính */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isLoggedIn && entryChapter ? (
                <>
                  <Link
                    href={`/doc/${story.slug}/${entryChapter.slug}`}
                    className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-6 text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {resumeChapter ? "Đọc tiếp" : "Đọc từ chương 1"}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handlePlayChapter(entryChapter)}
                    className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-page px-5 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
                  >
                    <Headphones
                      className="h-4 w-4 text-sage"
                      aria-hidden="true"
                    />
                    <span>Nghe audio</span>
                  </button>
                </>
              ) : (
                <Link
                  href={`/dang-nhap?next=${encodeURIComponent(`/truyen/${story.slug}`)}`}
                  className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-6 text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Đăng nhập để đọc &amp; nghe</span>
                </Link>
              )}
              {story.fromApi && user && isLoggedIn && (
                <StoryBookmarkButton
                  key={`${user.id}/${story.slug}`}
                  slug={story.slug}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bố cục 2 cột: Danh sách chương + Bình luận | Nguồn & Bản quyền */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          {/* Danh sách chương */}
          <section
            aria-labelledby="chapters-heading"
            className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6"
          >
            <h2
              id="chapters-heading"
              className="text-lg font-bold tracking-tight text-ink"
            >
              Danh sách chương ({story.chapters.length})
            </h2>

            <ul className="mt-4 divide-y divide-line">
              {story.chapters.map((chapter) => {
                const isCurrent =
                  currentTrack?.storyId === story.id &&
                  currentTrack?.chapterTitle === chapter.title;
                const isCurrentPlaying = isCurrent && isPlaying;

                return (
                  <li
                    key={chapter.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">
                        {chapter.title}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        Thời lượng:{" "}
                        <span className="font-mono tabular-nums">
                          {chapter.durationLabel}
                        </span>{" "}
                        • Giọng {chapter.voice}
                      </p>
                    </div>

                    {isLoggedIn ? (
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/doc/${story.slug}/${chapter.slug}`}
                          className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
                        >
                          <BookOpen
                            className="h-3.5 w-3.5 text-sage"
                            aria-hidden="true"
                          />
                          <span>Đọc</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handlePlayChapter(chapter)}
                          className={`inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border px-4 text-xs font-semibold transition-colors ${
                            isCurrentPlaying
                              ? "border-lantern bg-lantern-soft/75 text-ink"
                              : "border-line bg-page text-ink hover:border-line-strong hover:bg-sage-soft"
                          }`}
                        >
                          {isCurrentPlaying ? (
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Play
                              className="h-3.5 w-3.5 fill-current text-sage"
                              aria-hidden="true"
                            />
                          )}
                          <span>{isCurrentPlaying ? "Đang phát" : "Nghe"}</span>
                        </button>
                      </div>
                    ) : (
                      <Link
                        href={`/dang-nhap?next=${encodeURIComponent(`/truyen/${story.slug}`)}`}
                        className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                      >
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Khóa</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Bình luận */}
          {story.fromApi ? (
            <LiveStoryComments
              key={`${story.slug}/${user?.id ?? "guest"}`}
              slug={story.slug}
            />
          ) : (
            <StoryCommentsSection initialComments={story.comments} />
          )}
        </div>

        {/* Thông tin nguồn & bản quyền */}
        <aside className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-sage"
              aria-hidden="true"
            />
            <div className="space-y-2 text-xs">
              <h2 className="text-sm font-bold text-ink">
                Nguồn &amp; Bản quyền
              </h2>
              <p className="text-ink-secondary">
                <strong className="text-ink">Loại quyền:</strong>{" "}
                {story.rightsLabel}
              </p>
              <p className="text-ink-secondary">
                <strong className="text-ink">Nguồn văn bản:</strong>{" "}
                {story.sourceNote}
              </p>
              <p className="text-ink-secondary">
                <strong className="text-ink">Ảnh bìa:</strong> {story.coverNote}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
