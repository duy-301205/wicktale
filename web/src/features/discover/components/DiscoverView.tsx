"use client";

import { useEffect, useMemo, useState } from "react";
import {
  formatLabels,
  genreLabels,
  loadCatalog,
  matchesGenre,
  optionKey,
  originLabels,
  StoryCover,
} from "@/features/stories";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Eye, MessageSquare, Search } from "lucide-react";
import { getCatalogStories } from "../data/catalogStories";
import styles from "@/styles/selectPicker.module.css";

const filterClass = `${styles.filter} h-11 w-full rounded-pill border border-line bg-page px-3 text-sm text-ink focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage`;

export function DiscoverView() {
  const router = useRouter();
  const search = useSearchParams();
  const requestedGenre = search.get("the-loai");
  const [selectedGenre, setSelectedGenre] = useState<string>(
    optionKey(genreLabels, requestedGenre) ?? "",
  );
  const [selectedFormat, setSelectedFormat] = useState("");
  const [selectedOrigin, setSelectedOrigin] = useState("");
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState<ReturnType<typeof getCatalogStories>>(
    [],
  );
  const [catalogStatus, setCatalogStatus] = useState<
    "loading" | "ready" | "failed"
  >("loading");

  useEffect(() => {
    const controller = new AbortController();
    void loadCatalog(controller.signal).then(
      (stories) => {
        if (!controller.signal.aborted) {
          setCatalog(getCatalogStories(stories));
          setCatalogStatus("ready");
        }
      },
      () => {
        if (!controller.signal.aborted) setCatalogStatus("failed");
      },
    );
    return () => controller.abort();
  }, []);

  const filteredStories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return catalog.filter((story) => {
      const matchQuery =
        !normalizedQuery ||
        story.title.toLowerCase().includes(normalizedQuery) ||
        story.author.toLowerCase().includes(normalizedQuery) ||
        story.summary.toLowerCase().includes(normalizedQuery);

      return (
        matchQuery &&
        matchesGenre(story.genreId, selectedGenre) &&
        (!selectedFormat || story.format === selectedFormat) &&
        (!selectedOrigin || story.origin === selectedOrigin)
      );
    });
  }, [catalog, query, selectedGenre, selectedFormat, selectedOrigin]);

  const handleResetFilters = () => {
    setSelectedGenre("");
    setSelectedFormat("");
    setSelectedOrigin("");
    setQuery("");
    if (requestedGenre) router.replace("/kham-pha", { scroll: false });
  };

  return (
    <div className="space-y-6">
      {/* Tiêu đề trang */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Khám phá kho truyện
        </h1>
      </header>

      <section
        aria-label="Bộ lọc và tìm kiếm truyện"
        className="grid gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] sm:grid-cols-2 lg:grid-cols-4 lg:px-4"
      >
        <select
          aria-label="Thể loại"
          className={filterClass}
          value={selectedGenre}
          onChange={(event) => setSelectedGenre(event.target.value)}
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
          onChange={(event) => setSelectedFormat(event.target.value)}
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
          onChange={(event) => setSelectedOrigin(event.target.value)}
        >
          <option value="">Tất cả nguồn gốc</option>
          {Object.entries(originLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <div className="relative w-full">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Lọc nhanh truyện theo tên"
            placeholder="Tìm theo tên truyện, tác giả..."
            className="h-11 w-full rounded-pill border border-line bg-page pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>
      </section>

      {/* Số lượng kết quả */}
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span className="tabular-nums">
          Hiển thị{" "}
          <strong className="text-ink">{filteredStories.length}</strong> tác
          phẩm
        </span>
        {(selectedGenre || selectedFormat || selectedOrigin || query) && (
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
      {catalogStatus === "loading" ? (
        <p role="status" className="text-sm text-ink-secondary">
          Đang tải kho truyện…
        </p>
      ) : catalogStatus === "failed" ? (
        <p role="alert" className="text-sm text-error">
          Chưa thể tải kho truyện. Vui lòng tải lại trang.
        </p>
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
    </div>
  );
}
