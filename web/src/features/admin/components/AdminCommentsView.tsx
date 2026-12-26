"use client";

import { useEffect, useState } from "react";
import {
  COMMENT_PAGE_SIZE,
  parseCommentPage,
  parseLiveComment,
  type LiveComment,
} from "@/features/stories";
import { adminRequest, object, text, nullableText } from "../utils/adminApi";

interface ModerationComment extends LiveComment {
  readonly storyTitle: string;
  readonly hiddenAt: string | null;
}

function parseModerationComment(value: unknown): ModerationComment {
  const row = object(value);
  return {
    ...parseLiveComment(row),
    storyTitle: text(row.story_title),
    hiddenAt: nullableText(row.hidden_at),
  };
}

const FILTERS = [
  { value: "all", label: "Tất cả" },
  { value: "visible", label: "Đang hiển thị" },
  { value: "hidden", label: "Đã ẩn" },
] as const;
type Filter = (typeof FILTERS)[number]["value"];

const COPY = {
  heading: "Quản lý bình luận",
  wait: "Đang tải bình luận…",
  empty: "Chưa có bình luận trong mục này.",
  loadFailed: "Chưa thể tải danh sách bình luận.",
  writeFailed: "Chưa thể cập nhật bình luận.",
  retry: "Thử lại",
  hide: "Ẩn",
  show: "Hiện lại",
  delete: "Xóa",
  cancel: "Hủy",
  confirm: "Xóa vĩnh viễn bình luận này?",
  previous: "Trang trước",
  next: "Trang sau",
} as const;
const BUTTON =
  "inline-flex min-h-[var(--touch-min)] cursor-pointer items-center rounded-pill border border-line px-4 text-xs font-semibold text-ink hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-50";
const PATH = "/v1/admin/comments";

async function loadPage(filter: Filter, page: number, signal: AbortSignal) {
  const query = new URLSearchParams({
    limit: String(COMMENT_PAGE_SIZE),
    offset: String(page * COMMENT_PAGE_SIZE),
  });
  if (filter !== "all") query.set("hidden", String(filter === "hidden"));
  return parseCommentPage(
    await adminRequest(`${PATH}?${query}`, "GET", undefined, signal),
    parseModerationComment,
  );
}

export function AdminCommentsView() {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<Awaited<ReturnType<typeof loadPage>>>();
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [writeFailed, setWriteFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number>();

  useEffect(() => {
    const controller = new AbortController();
    void loadPage(filter, page, controller.signal).then(
      (result) => {
        if (controller.signal.aborted) return;
        if (!result.items.length && page > 0) {
          setPage(page - 1);
          return;
        }
        setData(result);
        setLoadFailed(false);
        setLoading(false);
      },
      () => {
        if (controller.signal.aborted) return;
        setLoadFailed(true);
        setLoading(false);
      },
    );
    return () => controller.abort();
  }, [filter, page, revision]);

  const startLoad = () => {
    setLoading(true);
    setLoadFailed(false);
    setConfirmDelete(undefined);
  };

  const update = async (comment: ModerationComment, remove = false) => {
    if (pending) return;
    setPending(true);
    setWriteFailed(false);
    try {
      const path = `${PATH}/${comment.id}`;
      if (remove) await adminRequest(path, "DELETE");
      else
        await adminRequest(`${path}/visibility`, "PATCH", {
          hidden: !comment.hiddenAt,
        });
      startLoad();
      setRevision((version) => version + 1);
    } catch {
      setWriteFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">
        {COPY.heading}
      </h1>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Lọc trạng thái bình luận"
      >
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={
              BUTTON + (filter === item.value ? " bg-sage-soft" : " bg-surface")
            }
            aria-pressed={filter === item.value}
            disabled={pending}
            onClick={() => {
              if (filter !== item.value) {
                startLoad();
                setFilter(item.value);
                setPage(0);
              }
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {writeFailed && (
        <p className="text-sm text-error" role="alert">
          {COPY.writeFailed}
        </p>
      )}
      {loading && (
        <p role="status" className="text-sm text-ink-secondary">
          {COPY.wait}
        </p>
      )}
      {loadFailed && (
        <p role="alert" className="text-sm text-error">
          {COPY.loadFailed}{" "}
          <button
            type="button"
            className={BUTTON}
            onClick={() => {
              startLoad();
              setRevision((version) => version + 1);
            }}
          >
            {COPY.retry}
          </button>
        </p>
      )}
      {!loading && !loadFailed && data && (
        <>
          {data.items.length === 0 ? (
            <p className="text-sm text-ink-secondary">{COPY.empty}</p>
          ) : (
            <ul className="overflow-hidden divide-y divide-line rounded-lg border border-line bg-surface">
              {data.items.map((comment) => (
                <li key={comment.id} className="space-y-2 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm text-ink">
                      {comment.authorName}
                    </strong>
                    <span className="text-xs text-ink-secondary">
                      · {comment.storyTitle}
                    </span>
                    <time
                      className="text-xs text-ink-muted"
                      dateTime={comment.createdAt}
                    >
                      {new Date(comment.createdAt).toLocaleString("vi-VN")}
                    </time>
                    {comment.hiddenAt && (
                      <span className="rounded-pill bg-subtle px-2 text-xs text-ink-secondary">
                        {FILTERS[2].label}
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm text-ink-secondary">
                    {comment.content}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {confirmDelete === comment.id ? (
                      <>
                        <span className="text-xs text-ink">{COPY.confirm}</span>
                        <button
                          type="button"
                          className={BUTTON}
                          disabled={pending}
                          onClick={() => void update(comment, true)}
                        >
                          {COPY.delete}
                        </button>
                        <button
                          type="button"
                          className={BUTTON}
                          disabled={pending}
                          onClick={() => setConfirmDelete(undefined)}
                        >
                          {COPY.cancel}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={BUTTON}
                          disabled={pending}
                          onClick={() => void update(comment)}
                        >
                          {comment.hiddenAt ? COPY.show : COPY.hide}
                        </button>
                        <button
                          type="button"
                          className={BUTTON}
                          disabled={pending}
                          onClick={() => setConfirmDelete(comment.id)}
                        >
                          {COPY.delete}
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {(page > 0 || data.hasMore) && (
            <div className="flex gap-2">
              <button
                type="button"
                className={BUTTON}
                disabled={pending || page === 0}
                onClick={() => {
                  startLoad();
                  setPage(page - 1);
                }}
              >
                {COPY.previous}
              </button>
              <button
                type="button"
                className={BUTTON}
                disabled={pending || !data.hasMore}
                onClick={() => {
                  startLoad();
                  setPage(page + 1);
                }}
              >
                {COPY.next}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
