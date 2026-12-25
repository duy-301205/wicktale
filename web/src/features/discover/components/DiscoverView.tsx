"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookMarked, Lock, Pause, Play, Search } from "lucide-react";
import { useAuthStore } from "@/features/auth";
import { usePlayerStore } from "@/features/player";
import {
  CATALOG_STORIES,
  GENRE_FILTERS,
  type CatalogStory,
  type GenreCategory,
} from "../data/catalogStories";

export function DiscoverView() {
  const [selectedGenre, setSelectedGenre] = useState<GenreCategory>("all");
  const [query, setQuery] = useState("");

  const { user, hasHydrated } = useAuthStore();
  const { currentTrack, isPlaying, selectTrack, togglePlay } = usePlayerStore();
  const isLoggedIn = hasHydrated && user !== null;

  const filteredStories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return CATALOG_STORIES.filter((story) => {
      const matchGenre =
        selectedGenre === "all" || story.genreId === selectedGenre;
      const matchQuery =
        !normalizedQuery ||
        story.title.toLowerCase().includes(normalizedQuery) ||
        story.author.toLowerCase().includes(normalizedQuery) ||
        story.summary.toLowerCase().includes(normalizedQuery);

      return matchGenre && matchQuery;
    });
  }, [query, selectedGenre]);

  const handlePlayStory = (story: CatalogStory) => {
    if (currentTrack?.storyId === story.id) {
      togglePlay();
      return;
    }

    selectTrack({
      storyId: story.id,
      title: story.title,
      chapterTitle: story.chapterCountLabel,
      rightsLabel: story.rightsLabel,
      durationLabel: story.durationLabel,
      isSyntheticVoice: story.isSyntheticVoice,
    });
  };

  const handleResetFilters = () => {
    setSelectedGenre("all");
    setQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Tiêu đề trang */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Khám phá kho truyện
          </h1>
          <p className="text-sm text-ink-secondary sm:text-base">
            Chọn thể loại yêu thích hoặc tìm nhanh câu chuyện cho buổi tối của
            bạn.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Lọc nhanh truyện theo tên"
            placeholder="Lọc theo tên truyện, tác giả..."
            className="h-11 w-full rounded-pill border border-line bg-surface pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>
      </header>

      {/* Bộ lọc theo Thể loại */}
      <section
        aria-label="Bộ lọc thể loại"
        className="space-y-2.5 rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5"
      >
        <p className="text-xs font-bold tracking-wide text-ink-secondary uppercase">
          Theo thể loại
        </p>
        <div className="flex flex-wrap gap-2">
          {GENRE_FILTERS.map((genre) => {
            const active = selectedGenre === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => setSelectedGenre(genre.id)}
                aria-pressed={active}
                className={`min-h-[var(--touch-min)] rounded-pill border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                  active
                    ? "border-sage bg-sage-soft text-ink"
                    : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {genre.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Số lượng kết quả */}
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span>
          Hiển thị <strong className="text-ink">{filteredStories.length}</strong>{" "}
          tác phẩm
        </span>
        {(selectedGenre !== "all" || query) && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="font-semibold text-sage underline-offset-4 hover:underline"
          >
            Đặt lại bộ lọc
          </button>
        )}
      </div>

      {/* Danh sách truyện */}
      {filteredStories.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-base font-semibold text-ink">
            Chưa tìm thấy truyện phù hợp với bộ lọc này.
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Bạn thử đổi thể loại hoặc xóa từ khóa tìm kiếm nhé.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill border border-line bg-page px-5 text-sm font-semibold text-ink hover:bg-sage-soft"
          >
            Xem tất cả truyện
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStories.map((story) => {
            const isCurrent = currentTrack?.storyId === story.id;
            const isCurrentPlaying = isCurrent && isPlaying;

            return (
              <article
                key={story.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-24 w-18 shrink-0 flex-col justify-between rounded-sm border border-line bg-gradient-to-b from-sage-soft via-subtle to-lantern-soft/55 p-2">
                      <BookMarked
                        className="h-3.5 w-3.5 text-sage"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-3 font-serif text-[10px] font-semibold leading-tight text-ink">
                        {story.title}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-pill bg-sage-soft px-2.5 py-0.5 text-[10px] font-semibold text-ink">
                        {story.genreLabel}
                      </span>

                      <h2 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-ink">
                        {story.title}
                      </h2>
                      <p className="mt-1 text-xs text-ink-secondary">
                        {story.author}
                      </p>
                    </div>
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                    {story.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                    <span>
                      {story.rightsLabel}
                      {story.isSyntheticVoice ? " • Giọng tổng hợp" : ""}
                    </span>
                    <span className="font-mono tabular-nums">
                      {story.chapterCountLabel} • {story.durationLabel}
                    </span>
                  </div>
                </div>

                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => handlePlayStory(story)}
                    className="inline-flex min-h-[var(--touch-min)] w-full items-center justify-center gap-2 rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-4 text-xs font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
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
                      {isCurrentPlaying ? "Đang phát" : "Nghe & đọc ngay"}
                    </span>
                  </button>
                ) : (
                  <Link
                    href="/dang-nhap"
                    className="inline-flex min-h-[var(--touch-min)] w-full items-center justify-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
                  >
                    <Lock className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                    <span>Đăng nhập để đọc</span>
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
