"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PaginationControls, usePagedList } from "@/features/layout";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, FilePlus2, Pencil, Search } from "lucide-react";
import {
  changePublication,
  listAdminStories,
  loadStoryDraft,
  type AdminStoryRecord,
} from "../utils/adminApi";
import { type AdminStoryStatus, useAdminStore } from "../store/useAdminStore";

type StatusFilter = "all" | AdminStoryStatus;

const STATUS_TABS: readonly {
  readonly id: StatusFilter;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả" },
  { id: "published", label: "Đã xuất bản" },
  { id: "draft", label: "Nháp" },
  { id: "hidden", label: "Đã ẩn" },
];

const STATUS_LABELS: Record<AdminStoryStatus, string> = {
  published: "Đã xuất bản",
  draft: "Nháp",
  hidden: "Đã ẩn",
};

export function AdminStoryCatalogView() {
  const router = useRouter();
  const { replaceDraft, resetDraft } = useAdminStore();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const load = useCallback(
    (page: number, signal: AbortSignal) => {
      const params = new URLSearchParams({
        limit: "20",
        offset: String(page * 20),
      });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (query.trim()) params.set("q", query.trim());
      return listAdminStories(params, signal);
    },
    [query, statusFilter],
  );
  const { page, setPage, data, loading, failed, refresh } = usePagedList(
    load,
    true,
    200,
  );
  const filteredStories = data?.items ?? [];

  const handleEdit = async (story: AdminStoryRecord) => {
    setPending(true);
    setError("");
    try {
      replaceDraft(await loadStoryDraft(story));
      router.push("/admin/soan-truyen");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Chưa thể mở truyện để sửa.",
      );
    } finally {
      setPending(false);
    }
  };

  const handleCreateNew = () => {
    resetDraft();
    router.push("/admin/soan-truyen");
  };

  const handleToggleHide = async (story: AdminStoryRecord) => {
    setPending(true);
    setError("");
    try {
      await changePublication(story.id, story.status === "hidden");
      refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Chưa thể đổi trạng thái truyện.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Kho truyện
        </h1>

        <button
          type="button"
          onClick={handleCreateNew}
          disabled={pending}
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-5 text-sm font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>Soạn truyện mới</span>
        </button>
      </header>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}

      {/* Thanh lọc & tìm kiếm */}
      <section
        aria-label="Lọc và tìm kiếm kho truyện"
        className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] lg:flex-row lg:items-center lg:justify-between lg:px-4"
      >
        <div
          role="tablist"
          aria-label="Lọc trạng thái"
          className="flex flex-wrap gap-1.5"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            const count = data?.counts[tab.id];

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setPage(0);
                  setStatusFilter(tab.id);
                }}
                className={`inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill px-4 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-sage-soft text-ink"
                    : "text-ink-secondary hover:bg-page hover:text-ink"
                }`}
              >
                <span>{tab.label}</span>
                {count !== undefined && (
                  <span className="tabular-nums text-ink-muted">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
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
            aria-label="Tìm truyện trong kho quản trị"
            placeholder="Tìm tên truyện, tác giả..."
            className="h-11 w-full rounded-pill border border-line bg-page pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>
      </section>

      {/* Danh sách truyện */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--shadow-soft)]">
        {loading ? (
          <p className="p-8 text-center text-sm text-ink-secondary">
            Đang tải kho truyện…
          </p>
        ) : failed ? (
          <div className="flex flex-wrap items-center justify-center gap-2 p-5">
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
          <div className="p-8 text-center text-sm text-ink-secondary">
            Không tìm thấy truyện phù hợp.
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {filteredStories.map((story) => (
              <li
                key={story.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-sm border border-line bg-sage-soft">
                    <Image
                      src={story.coverUrl}
                      unoptimized={story.coverUrl.startsWith("https://")}
                      alt={`Bìa ${story.title}`}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/truyen/${story.slug}`}
                        className="truncate text-sm font-bold text-ink hover:text-sage"
                      >
                        {story.title}
                      </Link>
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {story.author} · {STATUS_LABELS[story.status]}
                      {story.hasAudio === null
                        ? ""
                        : story.hasAudio
                          ? " · Có audio"
                          : " · Chỉ đọc"}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {story.updatedAtLabel &&
                        `Cập nhật: ${story.updatedAtLabel}`}
                      {story.updatedBy && ` bởi ${story.updatedBy}`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(story)}
                    disabled={pending}
                    className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
                  >
                    <Pencil
                      className="h-3.5 w-3.5 text-sage"
                      aria-hidden="true"
                    />
                    <span>Sửa</span>
                  </button>

                  {story.status !== "draft" && (
                    <button
                      type="button"
                      onClick={() => handleToggleHide(story)}
                      disabled={pending}
                      className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                    >
                      {story.status === "hidden" ? (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hiện lại</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ẩn</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {data && (
        <PaginationControls
          page={page}
          hasMore={data.hasMore}
          onChange={setPage}
          disabled={pending}
        />
      )}
    </div>
  );
}
