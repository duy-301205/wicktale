"use client";

import { useEffect, useState } from "react";
import { loadLibrary, StoryCover, writeBookmark } from "@/features/stories";
import Link from "next/link";
import { Compass, Lock, Play, Trash2 } from "lucide-react";
import { getAccessToken, useAuthStore } from "@/features/auth";
import { WicktaleLoader } from "@/features/layout";
import { LIBRARY_TABS, type LibraryTab } from "../data/libraryTabs";

type LibraryEntry = Awaited<ReturnType<typeof loadLibrary>>[number];

function matchesTab(item: LibraryEntry, tab: LibraryTab): boolean {
  if (tab === "all") return true;
  if (tab === "saved") return item.saved;
  return (
    item.progress !== null && item.progress.completed === (tab === "completed")
  );
}

export function LibraryView() {
  const { user, hasHydrated } = useAuthStore();
  const userId = user?.id;
  const [activeTab, setActiveTab] = useState<LibraryTab>("all");
  const [library, setLibrary] = useState<{
    userId: string;
    items: LibraryEntry[];
  }>();
  const [failedFor, setFailedFor] = useState<string>();
  const [removing, setRemoving] = useState<string>();
  const [removeFailed, setRemoveFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const { signal } = controller;
    void getAccessToken()
      .then((token) => loadLibrary(token, signal))
      .then(
        (items) => {
          if (!signal.aborted) setLibrary({ userId, items });
        },
        () => {
          if (!signal.aborted) setFailedFor(userId);
        },
      );
    return () => controller.abort();
  }, [userId]);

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

  if (failedFor === user.id && library?.userId !== user.id) {
    return (
      <p role="alert" className="text-error">
        Ch?a th? t?i t? s?ch. Vui l?ng t?i l?i trang.
      </p>
    );
  }
  if (library?.userId !== user.id) {
    return <WicktaleLoader label="?ang t?i t? s?ch?" />;
  }
  const entries = library.items;
  const visibleStories = entries.filter((item) => matchesTab(item, activeTab));

  const handleRemoveStory = async (slug: string) => {
    setRemoving(slug);
    setRemoveFailed(false);
    try {
      await writeBookmark(slug, false, await getAccessToken());
      setLibrary((previous) =>
        previous?.userId === user.id
          ? {
              ...previous,
              items: previous.items.flatMap((item) =>
                item.story.slug !== slug
                  ? [item]
                  : item.progress
                    ? [{ ...item, saved: false }]
                    : [],
              ),
            }
          : previous,
      );
    } catch {
      setRemoveFailed(true);
    } finally {
      setRemoving(undefined);
    }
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
      </header>

      {removeFailed && (
        <p role="alert" className="text-sm text-error">
          Ch?a th? b? l?u truy?n.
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
          const count = entries.filter((item) =>
            matchesTab(item, tab.id),
          ).length;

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
    </div>
  );
}
