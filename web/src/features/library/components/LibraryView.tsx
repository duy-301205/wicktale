"use client";

import { useCallback, useState } from "react";
import { loadLibrary, StoryCover, writeBookmark } from "@/features/stories";
import Link from "next/link";
import { Compass, Lock, Play, Trash2 } from "lucide-react";
import { getAccessToken, useAuthStore } from "@/features/auth";
import {
  PaginationControls,
  usePagedList,
  WicktaleLoader,
} from "@/features/layout";
import { LIBRARY_TABS, type LibraryTab } from "../data/libraryTabs";

export function LibraryView() {
  const { user, hasHydrated } = useAuthStore();
  const userId = user?.id;
  const [activeTab, setActiveTab] = useState<LibraryTab>("all");
  const [removing, setRemoving] = useState<string>();
  const [removeFailed, setRemoveFailed] = useState(false);
  const load = useCallback(
    async (page: number, signal: AbortSignal) => {
      if (!userId) throw new Error("Bạn cần đăng nhập.");
      const query = new URLSearchParams({
        limit: "12",
        offset: String(page * 12),
        include_counts: "true",
      });
      if (activeTab !== "all") query.set("status", activeTab);
      return loadLibrary(await getAccessToken(), query, signal);
    },
    [userId, activeTab],
  );
  const { page, setPage, data, loading, failed, refresh } = usePagedList(
    load,
    Boolean(userId),
  );
  const visibleStories = data?.items ?? [];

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
          Tủ sách lưu lại các truyện bạn đang đọc dở, tiến độ nghe audio và danh
          sách yêu thích trên mọi thiết bị.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dang-nhap?next=%2Ftu-sach"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill bg-lantern px-6 text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95"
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

  const handleRemoveStory = async (slug: string) => {
    setRemoving(slug);
    setRemoveFailed(false);
    try {
      await writeBookmark(slug, false, await getAccessToken());
      refresh();
    } catch {
      setRemoveFailed(true);
    } finally {
      setRemoving(undefined);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Tủ sách của tôi</h1>

      {removeFailed && (
        <p role="alert" className="text-sm text-error">
          Chưa thể bỏ lưu truyện.
        </p>
      )}

      {/* Tabs phân loại trong Tủ sách */}
      <div
        role="tablist"
        aria-label="Lọc tủ sách"
        className="flex flex-wrap gap-2"
      >
        {LIBRARY_TABS.map((tab) => {
          const active = activeTab === tab.id;
          const count = data?.counts[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setPage(0);
                setActiveTab(tab.id);
              }}
              className={`inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                active
                  ? "border-sage bg-sage-soft text-ink"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              <span>{tab.label}</span>
              {count !== undefined && (
                <span className="rounded-pill bg-page px-2 py-0.5 font-mono text-[11px] text-ink">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Danh sách truyện trong Tủ sách */}
      {loading ? (
        <WicktaleLoader label="Đang tải tủ sách…" />
      ) : failed ? (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-error">
            Chưa thể tải tủ sách.
          </p>
          <button
            type="button"
            onClick={refresh}
            className="min-h-[var(--touch-min)] px-2 text-sm font-semibold text-sage"
          >
            Thử lại
          </button>
        </div>
      ) : visibleStories.length === 0 ? (
        <section className="rounded-lg border border-line bg-surface p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-base font-semibold text-ink">
            Chưa có truyện nào trong mục này.
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Hãy ghé kho truyện để thêm những câu chuyện mới vào tủ sách của bạn.
          </p>
          <Link
            href="/kham-pha"
            className="mt-5 inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-6 text-sm font-bold text-on-accent"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Khám phá kho truyện</span>
          </Link>
        </section>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleStories.map(({ story, chapter, progress, saved }) => {
            const progressPercent = progress?.completed
              ? 100
              : chapter?.durationSeconds && progress
                ? Math.round(
                    Math.min(
                      100,
                      Math.max(
                        0,
                        (progress.positionSeconds / chapter.durationSeconds) *
                          100,
                      ),
                    ),
                  )
                : 0;
            const primaryLabel = progress?.completed
              ? "Đọc lại"
              : progress && chapter
                ? chapter.hasAudio
                  ? "Đọc & nghe tiếp"
                  : "Đọc tiếp"
                : "Mở truyện";
            const href =
              chapter && !progress?.completed
                ? `/doc/${story.slug}/${chapter.slug}`
                : `/truyen/${story.slug}`;

            return (
              <article
                key={story.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-line bg-surface p-3.5 shadow-[var(--shadow-soft)] transition-colors hover:border-line-strong"
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft">
                    <StoryCover
                      slug={story.slug}
                      src={story.coverUrl}
                      alt={`Bìa truyện ${story.title}`}
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-pill bg-sage-soft px-2.5 py-0.5 text-[10px] font-semibold text-ink">
                        {story.genreLabel}
                      </span>
                      {chapter?.hasAudio && (
                        <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
                          {chapter.durationLabel}
                        </span>
                      )}
                    </div>

                    <h2 className="line-clamp-1 text-base font-bold text-ink">
                      {story.title}
                    </h2>
                    <p className="line-clamp-1 text-xs font-medium text-ink-secondary">
                      {chapter?.title ?? "Đã lưu vào tủ sách"}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {story.rightsLabel}
                      {chapter?.isSyntheticVoice ? " • Giọng tổng hợp" : ""}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {(progress?.completed ||
                    Boolean(
                      chapter?.hasAudio && chapter.durationSeconds > 0,
                    )) && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-ink-secondary">
                        <span>Tiến độ</span>
                        <span className="font-mono tabular-nums">
                          {progressPercent}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-pill bg-subtle">
                        <div
                          className="h-full rounded-pill bg-sage-track"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Link
                      href={href}
                      className="inline-flex min-h-[var(--touch-min)] flex-1 items-center justify-center gap-2 rounded-pill bg-lantern px-4 text-xs font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      {primaryLabel}
                    </Link>
                    {saved && (
                      <button
                        type="button"
                        disabled={removing !== undefined}
                        onClick={() => handleRemoveStory(story.slug)}
                        aria-label={`Bỏ lưu ${story.title}`}
                        title="Bỏ lưu"
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-pill border border-line bg-page text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-wait"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {data && (
        <PaginationControls
          page={page}
          hasMore={data.hasMore}
          onChange={setPage}
          disabled={Boolean(removing)}
        />
      )}
    </div>
  );
}
