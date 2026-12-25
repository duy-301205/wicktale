"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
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
              className="group flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <div className="relative h-24 w-18 shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft">
                    <Image
                      src={story.coverUrl}
                      alt={`Bìa truyện ${story.title}`}
                      fill
                      sizes="72px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-pill bg-sage-soft px-2.5 py-0.5 text-[10px] font-semibold text-ink">
                      {story.genreLabel}
                    </span>

                    <h2 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-ink group-hover:text-sage">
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
              </div>

              <div className="flex items-center justify-between border-t border-line pt-3 text-xs">
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {story.chapterCountLabel} • {story.durationLabel}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-sage group-hover:text-ink">
                  <span>Xem chi tiết</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
