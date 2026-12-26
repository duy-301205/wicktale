"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, FilePlus2, Pencil, Search } from "lucide-react";
import { useAuthStore } from "@/features/auth";
import {
  type AdminStoryRecord,
  type AdminStoryStatus,
  useAdminStore,
} from "../store/useAdminStore";

type StatusFilter = "all" | AdminStoryStatus;

const STATUS_TABS: readonly { readonly id: StatusFilter; readonly label: string }[] = [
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
  const user = useAuthStore((state) => state.user);
  const { stories, loadStoryToDraft, resetDraft, setStoryStatus } =
    useAdminStore();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");

  const actorName = user?.name ?? "Quản trị viên";

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((story) => {
      const matchStatus =
        statusFilter === "all" || story.status === statusFilter;
      const matchQuery =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.author.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [query, statusFilter, stories]);

  const handleEdit = (storyId: string) => {
    loadStoryToDraft(storyId);
    router.push("/admin/soan-truyen");
  };

  const handleCreateNew = () => {
    resetDraft();
    router.push("/admin/soan-truyen");
  };

  const handleToggleHide = (story: AdminStoryRecord) => {
    const nextStatus: AdminStoryStatus =
      story.status === "hidden" ? "published" : "hidden";
    setStoryStatus(story.id, nextStatus, actorName);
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
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-5 text-sm font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>Soạn truyện mới</span>
        </button>
      </header>

      {/* Thanh lọc & tìm kiếm */}
      <section
        aria-label="Lọc và tìm kiếm kho truyện"
        className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3 shadow-[var(--shadow-soft)] lg:flex-row lg:items-center lg:justify-between lg:px-4"
      >
        <div role="tablist" aria-label="Lọc trạng thái" className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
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
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill px-4 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-sage-soft text-ink"
                    : "text-ink-secondary hover:bg-page hover:text-ink"
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums text-ink-muted">{count}</span>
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
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Tìm truyện trong kho quản trị"
            placeholder="Tìm tên truyện, tác giả..."
            className="h-11 w-full rounded-pill border border-line bg-page pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </div>
      </section>

      {/* Danh sách truyện */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--shadow-soft)]">
        {filteredStories.length === 0 ? (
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
                      {story.author} · {STATUS_LABELS[story.status]} ·{" "}
                      {story.hasAudio ? "Có audio" : "Chỉ đọc"}
                    </p>
                    <p className="text-xs text-ink-muted">
                      Cập nhật: {story.updatedAtLabel} bởi {story.updatedBy}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(story.id)}
                    className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
                  >
                    <Pencil className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                    <span>Sửa</span>
                  </button>

                  {story.status !== "draft" && (
                    <button
                      type="button"
                      onClick={() => handleToggleHide(story)}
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
    </div>
  );
}
