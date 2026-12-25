"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookMarked,
  Compass,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useAuthStore } from "@/features/auth";
import { WicktaleLoader } from "@/features/layout";
import { usePlayerStore } from "@/features/player";
import {
  INITIAL_LIBRARY_STORIES,
  LIBRARY_TABS,
  type LibraryStory,
  type LibraryTab,
} from "../data/sampleLibrary";

export function LibraryView() {
  const { user, hasHydrated } = useAuthStore();
  const { currentTrack, isPlaying, selectTrack, togglePlay } = usePlayerStore();

  const [activeTab, setActiveTab] = useState<LibraryTab>("all");
  const [stories, setStories] = useState<readonly LibraryStory[]>(
    INITIAL_LIBRARY_STORIES
  );

  const visibleStories = useMemo(() => {
    if (activeTab === "all") {
      return stories;
    }
    return stories.filter((story) => story.status === activeTab);
  }, [activeTab, stories]);

  if (!hasHydrated) {
    return <WicktaleLoader label="Đang mở tủ sách của bạn..." />;
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-lg border border-line bg-surface p-6 text-center shadow-[var(--shadow-soft)] sm:p-10">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-lantern-soft/70 text-lantern">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
          Đăng nhập để xem tủ sách của bạn
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Tủ sách lưu lại các truyện bạn đang đọc dở, tiến độ nghe audio và
          danh sách yêu thích trên mọi thiết bị.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dang-nhap"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-6 text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95"
          >
            Đăng nhập ngay
          </Link>
          <Link
            href="/kham-pha"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill border border-line bg-page px-5 text-sm font-semibold text-ink transition-colors hover:bg-sage-soft"
          >
            Khám phá kho truyện
          </Link>
        </div>
      </section>
    );
  }

  const handlePlayStory = (story: LibraryStory) => {
    if (currentTrack?.storyId === story.id) {
      togglePlay();
      return;
    }

    selectTrack({
      storyId: story.id,
      title: story.title,
      chapterTitle: story.chapterTitle,
      rightsLabel: story.rightsLabel,
      durationLabel: story.durationLabel,
      isSyntheticVoice: story.isSyntheticVoice,
    });
  };

  const handleRemoveStory = (storyId: string) => {
    setStories((prev) => prev.filter((item) => item.id !== storyId));
  };

  const handleRestoreSample = () => {
    setStories(INITIAL_LIBRARY_STORIES);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Tủ sách của tôi
          </h1>
          <p className="text-sm text-ink-secondary sm:text-base">
            Theo dõi tiến độ đọc, nghe tiếp chương dở và các truyện bạn đã lưu.
          </p>
        </div>

        {stories.length < INITIAL_LIBRARY_STORIES.length && (
          <button
            type="button"
            onClick={handleRestoreSample}
            className="inline-flex min-h-[var(--touch-min)] items-center gap-2 self-start rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            <span>Khôi phục danh sách mẫu</span>
          </button>
        )}
      </header>

      {/* Tabs phân loại trong Tủ sách */}
      <div
        role="tablist"
        aria-label="Lọc tủ sách"
        className="flex flex-wrap gap-2"
      >
        {LIBRARY_TABS.map((tab) => {
          const active = activeTab === tab.id;
          const count =
            tab.id === "all"
              ? stories.length
              : stories.filter((item) => item.status === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                active
                  ? "border-sage bg-sage-soft text-ink"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              <span>{tab.label}</span>
              <span className="rounded-pill bg-page px-2 py-0.5 font-mono text-[11px] text-ink">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Danh sách truyện trong Tủ sách */}
      {visibleStories.length === 0 ? (
        <section className="rounded-lg border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-base font-semibold text-ink">
            Chưa có truyện nào trong mục này.
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Hãy ghé kho truyện để thêm những câu chuyện mới vào tủ sách của bạn.
          </p>
          <Link
            href="/kham-pha"
            className="mt-5 inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-6 text-sm font-bold text-on-accent"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Khám phá kho truyện</span>
          </Link>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visibleStories.map((story) => {
            const isCurrent = currentTrack?.storyId === story.id;
            const isCurrentPlaying = isCurrent && isPlaying;
            const primaryLabel =
              story.status === "completed"
                ? "Nghe & đọc lại"
                : story.status === "saved"
                  ? "Bắt đầu nghe & đọc"
                  : "Tiếp tục nghe & đọc";

            return (
              <article
                key={story.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-24 w-18 shrink-0 flex-col justify-between rounded-sm border border-line bg-gradient-to-b from-sage-soft via-subtle to-lantern-soft/55 p-2">
                    <BookMarked
                      className="h-3.5 w-3.5 text-sage"
                      aria-hidden="true"
                    />
                    <span className="line-clamp-3 font-serif text-[10px] font-semibold leading-tight text-ink">
                      {story.title}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-pill bg-sage-soft px-2.5 py-0.5 text-[10px] font-semibold text-ink">
                        {story.genreLabel}
                      </span>
                      <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
                        {story.durationLabel}
                      </span>
                    </div>

                    <h2 className="line-clamp-1 text-base font-bold text-ink">
                      {story.title}
                    </h2>
                    <p className="line-clamp-1 text-xs font-medium text-ink-secondary">
                      {story.chapterTitle}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {story.rightsLabel}
                      {story.isSyntheticVoice ? " • Giọng tổng hợp" : ""}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-ink-secondary">
                      <span>Tiến độ</span>
                      <span className="font-mono tabular-nums">
                        {story.progressPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-pill bg-subtle">
                      <div
                        className="h-full rounded-pill bg-gradient-to-r from-sage to-lantern"
                        style={{ width: `${story.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayStory(story)}
                      className="inline-flex min-h-[var(--touch-min)] flex-1 items-center justify-center gap-2 rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-4 text-xs font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
                    >
                      {isCurrentPlaying ? (
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Play
                          className="h-3.5 w-3.5 fill-current"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {isCurrentPlaying ? "Đang phát" : primaryLabel}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveStory(story.id)}
                      aria-label={`Bỏ ${story.title} khỏi tủ sách`}
                      title="Bỏ khỏi tủ sách"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-line bg-page text-ink-secondary transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
