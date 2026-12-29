"use client";

import { useCallback, useEffect, useState } from "react";
import {
  formatLabels,
  genreLabels,
  loadCatalog,
  loadRecentStories,
  optionKey,
  originLabels,
  StoryCover,
  type Story,
} from "@/features/stories";
import Link from "next/link";
import { PaginationControls, usePagedList } from "@/features/layout";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Eye, Headphones, MessageSquare, Search } from "lucide-react";
import { getCatalogStories } from "../data/catalogStories";
import { DiscoverRecentCarousel } from "./DiscoverRecentCarousel";
import styles from "@/styles/selectPicker.module.css";

const filterClass = `${styles.filter} h-11 w-full rounded-pill border border-line bg-page px-3 text-sm text-ink focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage`;

export function DiscoverView() {
  const router = useRouter();
  const search = useSearchParams();
  const requestedGenre = search.get("the-loai");
  const requestedFormat = search.get("hinh-thuc");
  const requestedOrigin = search.get("nguon-goc");
  const requestedAudio = search.get("audio") === "true";
  const [selectedGenre, setSelectedGenre] = useState<string>(
    optionKey(genreLabels, requestedGenre) ?? "",
  );
  const [selectedFormat, setSelectedFormat] = useState<string>(
    optionKey(formatLabels, requestedFormat) ?? "",
  );
  const [selectedOrigin, setSelectedOrigin] = useState<string>(
    optionKey(originLabels, requestedOrigin) ?? "",
  );
  const [onlyAudio, setOnlyAudio] = useState(requestedAudio);
  const [query, setQuery] = useState("");
  const [recentStories, setRecentStories] = useState<Story[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    void loadRecentStories(controller.signal, 10)
      .then((items) => {
        if (!controller.signal.aborted) setRecentStories(items);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const load = useCallback(
    async (page: number, signal: AbortSignal) => {
      const params = new URLSearchParams({
        limit: "20",
        offset: String(page * 20),
      });
      if (selectedGenre) params.set("genre_id", selectedGenre);
      if (selectedFormat) params.set("format", selectedFormat);
      if (selectedOrigin) params.set("origin", selectedOrigin);
      if (onlyAudio) params.set("has_audio", "true");
      if (query.trim()) params.set("q", query.trim());
      const result = await loadCatalog(params, signal);
      return { ...result, items: getCatalogStories(result.items) };
    },
    [onlyAudio, query, selectedGenre, selectedFormat, selectedOrigin],
  );
  const { page, setPage, data, loading, failed, refresh } = usePagedList(
    load,
    true,
    200,
  );
  const filteredStories = data?.items ?? [];
  const isDefaultFilter =
    !selectedGenre &&
    !selectedFormat &&
    !selectedOrigin &&
    !onlyAudio &&
    !query.trim();

  const handleResetFilters = () => {
    setPage(0);
    setSelectedGenre("");
    setSelectedFormat("");
    setSelectedOrigin("");
    setOnlyAudio(false);
    setQuery("");
    if (requestedGenre || requestedFormat || requestedOrigin || requestedAudio) {
      router.replace("/kham-pha", { scroll: false });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Khám phá kho truyện</h1>

      <section
        aria-label="Bộ lọc và tìm kiếm truyện"
        className="grid gap-2.5 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_1.25fr] lg:items-center lg:px-4"
      >
        <select
          aria-label="Thể loại"
          className={filterClass}
          value={selectedGenre}
          onChange={(event) => {
            setPage(0);
            setSelectedGenre(event.target.value);
          }}
        >
          <option value="">Tất cả thể loại</option>
          {Object.entries(genreLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Hình thức"
          className={filterClass}
          value={selectedFormat}
          onChange={(event) => {
            setPage(0);
            setSelectedFormat(event.target.value);
          }}
        >
          <option value="">Tất cả hình thức</option>
          {Object.entries(formatLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Nguồn gốc"
          className={filterClass}
          value={selectedOrigin}
          onChange={(event) => {
            setPage(0);
            setSelectedOrigin(event.target.value);
          }}
        >
          <option value="">Tất cả nguồn gốc</option>
          {Object.entries(originLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <button
          type="button"
          aria-pressed={onlyAudio}
          title="Chỉ hiển thị các truyện có bản audio"
          onClick={() => {
            setPage(0);
            setOnlyAudio((prev) => !prev);
          }}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-pill border px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
            onlyAudio
              ? "border-sage bg-sage-soft text-ink"
              : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
          }`}
        >
          <Headphones className="h-4 w-4 text-sage" aria-hidden="true" />
          <span>Truyện audio</span>
        </button>

        <div className="relative w-full">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            maxLength={255}
            value={query}
            onChange={(event) => {
              setPage(0);
              setQuery(event.target.value);
            }}
            aria-label="Lọc nhanh truyện theo tên"
            placeholder="Tìm theo tên truyện, tác giả..."
            className="h-11 w-full rounded-pill border border-line bg-page pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>
      </section>

      {/* Băng chuyền 10 truyện mới xuất bản (chỉ hiện khi chưa lọc) */}
      {isDefaultFilter && recentStories.length > 0 && (
        <DiscoverRecentCarousel stories={recentStories} />
      )}

      {/* Số lượng kết quả */}
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span className="tabular-nums">
          Hiển thị{" "}
          <strong className="text-ink">{filteredStories.length}</strong> tác
          phẩm
        </span>
        {!isDefaultFilter && (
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
      {loading ? (
        <p role="status" className="text-sm text-ink-secondary">
          Đang tải kho truyện…
        </p>
      ) : failed ? (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-error">
            Chưa thể tải kho truyện.
          </p>
          <button
            type="button"
            onClick={refresh}
            className="min-h-[var(--touch-min)] px-2 text-sm font-semibold text-sage"
          >
            Thử lại
          </button>
        </div>
      ) : filteredStories.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-base font-semibold text-ink">
            Chưa tìm thấy truyện phù hợp với bộ lọc này.
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Bạn thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm nhé.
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {filteredStories.map((story) => (
            <Link
              key={story.id}
              href={`/truyen/${story.slug}`}
              className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong hover:bg-sage-soft/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
            >
              {/* Ảnh bìa dọc bên trái */}
              <div className="relative h-24 w-[68px] shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft shadow-xs">
                <StoryCover
                  slug={story.slug}
                  src={story.coverUrl}
                  alt={`Bìa truyện ${story.title}`}
                  fill
                  sizes="68px"
                  className="object-contain"
                />
              </div>

              {/* Thông tin bên phải: Tên sách, Tác giả, Số chương, Lượt xem & Bình luận */}
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                <h2 className="line-clamp-2 text-sm font-bold leading-snug text-ink group-hover:text-sage">
                  {story.title}
                </h2>
                <p className="truncate text-xs font-medium text-ink-secondary">
                  {story.author}
                </p>

                <p className="inline-flex items-center gap-1 text-xs text-ink-muted tabular-nums">
                  <BookOpen
                    className="h-3.5 w-3.5 text-sage"
                    aria-hidden="true"
                  />
                  <span>{story.chapterCountLabel}</span>
                </p>

                <div className="mt-1 flex items-center gap-4 text-xs text-ink-secondary tabular-nums">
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
      {data && (
        <PaginationControls
          page={page}
          hasMore={data.hasMore}
          onChange={setPage}
        />
      )}
    </div>
  );
}
