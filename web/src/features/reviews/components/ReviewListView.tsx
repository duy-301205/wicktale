"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Eye, Headphones, MessageSquare, Search } from "lucide-react";
import { PaginationControls, usePagedList } from "@/features/layout";
import { REVIEW_COPY, SAMPLE_REVIEWS } from "../data/sampleReviews";
import type { BookReviewSummary } from "../types/review";
import { loadReviewCatalog } from "../utils/reviewApi";

function filterSampleReviews(query: string): BookReviewSummary[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...SAMPLE_REVIEWS];
  return SAMPLE_REVIEWS.filter(
    (item) =>
      item.bookTitle.toLowerCase().includes(normalized) ||
      item.bookAuthor.toLowerCase().includes(normalized) ||
      item.reviewTitle.toLowerCase().includes(normalized),
  );
}

export function ReviewListView() {
  const [query, setQuery] = useState("");
  const [onlyAudio, setOnlyAudio] = useState(false);

  const load = useCallback(
    async (page: number, signal: AbortSignal) => {
      const params = new URLSearchParams({
        limit: "12",
        offset: String(page * 12),
      });
      if (onlyAudio) params.set("has_audio", "true");
      if (query.trim()) params.set("q", query.trim());

      try {
        const result = await loadReviewCatalog(params, signal);
        if (result.items.length === 0 && page === 0 && !onlyAudio) {
          return { items: filterSampleReviews(query), hasMore: false };
        }
        return result;
      } catch (err) {
        if (signal.aborted) throw err;
        const fallback = filterSampleReviews(query);
        return {
          items: onlyAudio ? fallback.filter((item) => item.hasAudio) : fallback,
          hasMore: false,
        };
      }
    },
    [onlyAudio, query],
  );

  const { page, setPage, data, loading } = usePagedList(load, true, 200);
  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <h1 className="sr-only">{REVIEW_COPY.pageTitle}</h1>

      {/* Bộ lọc và tìm kiếm */}
      <section
        aria-label="Tìm kiếm và lọc bài review sách"
        className="flex flex-col gap-2.5 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center lg:px-4"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setPage(0);
              setQuery(event.target.value);
            }}
            placeholder={REVIEW_COPY.searchPlaceholder}
            aria-label={REVIEW_COPY.searchAriaLabel}
            className="h-11 w-full rounded-pill border border-line bg-page pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setPage(0);
            setOnlyAudio((prev) => !prev);
          }}
          aria-pressed={onlyAudio}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-pill border px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
            onlyAudio
              ? "border-sage bg-sage-soft text-ink"
              : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
          }`}
        >
          <Headphones className="h-4 w-4 text-sage" aria-hidden="true" />
          <span>Review audio</span>
        </button>
      </section>

      {/* Số lượng kết quả */}
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span className="tabular-nums">
          Hiển thị <strong className="text-ink">{items.length}</strong> bài
          review
        </span>
      </div>

      {/* Danh sách thẻ review (giống bố cục thẻ trang Khám phá) */}
      {loading && items.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[1, 2, 3, 4].map((slot) => (
            <div
              key={slot}
              className="h-[122px] animate-pulse rounded-lg border border-line bg-surface/60 p-3"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-sm text-ink-secondary">{REVIEW_COPY.emptyState}</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((review) => (
            <Link
              key={review.id}
              href={`/review-sach/${review.slug}`}
              className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {/* Ảnh bìa dọc bên trái */}
              <div className="relative flex h-24 w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line bg-sage-soft shadow-xs">
                {review.coverUrl ? (
                  <Image
                    src={review.coverUrl}
                    alt={`Bìa sách ${review.bookTitle}`}
                    fill
                    sizes="68px"
                    className="object-contain"
                  />
                ) : (
                  <BookOpen
                    className="h-6 w-6 text-sage"
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Thông tin bên phải: Tên sách, Tác giả, Lượt xem & Bình luận */}
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                <h2 className="line-clamp-2 text-sm font-bold leading-snug text-ink group-hover:text-sage">
                  {review.bookTitle}
                </h2>
                <p className="truncate text-xs font-medium text-ink-secondary">
                  {review.bookAuthor}
                </p>

                <div className="mt-1 flex items-center gap-4 text-xs text-ink-secondary tabular-nums">
                  <span
                    className="inline-flex items-center gap-1.5"
                    title="Lượt xem"
                  >
                    <Eye className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                    <span>{review.viewsCount}</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5"
                    title="Bình luận"
                  >
                    <MessageSquare
                      className="h-3.5 w-3.5 text-sage"
                      aria-hidden="true"
                    />
                    <span>{review.commentsCount}</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {data && (
        <PaginationControls
          page={page}
          hasMore={data.hasMore}
          disabled={loading}
          onChange={setPage}
        />
      )}
    </div>
  );
}
