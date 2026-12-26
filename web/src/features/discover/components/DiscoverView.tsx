"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Eye, MessageSquare, Search } from "lucide-react";
import {
  GENRE_FILTERS,
  getCatalogStories,
  type GenreCategory,
} from "../data/catalogStories";

const CATALOG_STORIES = getCatalogStories();

export function DiscoverView() {
  const [selectedGenre, setSelectedGenre] = useState<GenreCategory>("all");
  const [query, setQuery] = useState("");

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
            Chọn thể loại yêu thích và bấm vào từng truyện để xem chi tiết, tóm
            tắt và danh sách chương.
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

      {/* Danh sách thẻ truyện (bấm vào để mở trang Chi tiết) */}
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
          {filteredStories.map((story) => (
            <Link
              key={story.id}
              href={`/truyen/${story.slug}`}
              className="group flex items-center gap-4 rounded-lg border border-line bg-surface p-4 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {/* Ảnh bìa dọc bên trái */}
              <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft shadow-xs">
                <Image
                  src={story.coverUrl}
                  alt={`Bìa truyện ${story.title}`}
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Thông tin bên phải: Tên sách, Tác giả, Số chương, Số tym & comment */}
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
                <h2 className="line-clamp-2 text-base font-bold leading-snug text-ink group-hover:text-sage">
                  {story.title}
                </h2>
                <p className="truncate text-xs font-medium text-ink-secondary">
                  {story.author}
                </p>

                <p className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <BookOpen className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                  <span>{story.chapterCountLabel}</span>
                </p>

                <div className="mt-1 flex items-center gap-4 font-mono text-xs text-ink-secondary tabular-nums">
                  <span
                    className="inline-flex items-center gap-1.5"
                    title="Lượt xem"
                  >
                    <Eye className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                    <span>{story.viewsCount}</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5"
                    title="Bình luận"
                  >
                    <MessageSquare
                      className="h-3.5 w-3.5 text-sage"
                      aria-hidden="true"
                    />
                    <span>{story.commentsCount}</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
