"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { MessageSquare, Send } from "lucide-react";
import { useAuthStore } from "@/features/auth";
import {
  loadComments,
  writeComment,
  type LiveComment,
} from "../utils/commentApi";

const COPY = {
  title: "Bình luận",
  input: "Viết cảm nhận của bạn về truyện",
  placeholder: "Chia sẻ cảm nhận của bạn về câu chuyện này…",
  send: "Gửi bình luận",
  save: "Lưu chỉnh sửa",
  cancel: "Hủy",
  edit: "Sửa",
  delete: "Xóa",
  confirm: "Xác nhận xóa bình luận này?",
  login: "Đăng nhập để bình luận",
  waiting: "Đang tải bình luận…",
  empty: "Chưa có bình luận.",
  loadFailed: "Chưa thể tải bình luận.",
  writeFailed: "Chưa thể cập nhật bình luận. Vui lòng thử lại.",
  retry: "Thử lại",
  previous: "Trang trước",
  next: "Trang sau",
} as const;

const BUTTON =
  "inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-2 rounded-pill border border-line px-4 text-xs font-semibold text-ink hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-50";

export function LiveStoryComments({
  slug,
  onCountChange,
}: {
  slug: string;
  onCountChange: (count: number) => void;
}) {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hasHydrated);
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof loadComments>>>();
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [failure, setFailure] = useState("");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<number>();
  const [confirmDelete, setConfirmDelete] = useState<number>();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void loadComments(slug, page, controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        if (data.total !== undefined) onCountChange(data.total);
        if (!data.items.length && page > 0) {
          setPage(page - 1);
          return;
        }
        setResult(data);
        setLoading(false);
        setLoadFailed(false);
      },
      () => {
        if (controller.signal.aborted) return;
        setLoadFailed(true);
        setLoading(false);
      },
    );
    return () => controller.abort();
  }, [slug, page, revision, onCountChange]);

  const resetEditor = () => {
    setEditing(undefined);
    setDraft("");
  };
  const movePage = (target: number) => {
    setLoading(true);
    setLoadFailed(false);
    setConfirmDelete(undefined);
    resetEditor();
    setPage(target);
  };
  const act = async (method: "POST" | "PATCH" | "DELETE", id?: number) => {
    if (pending || !user) return;
    setPending(true);
    setFailure("");
    try {
      await writeComment(
        slug,
        method,
        id,
        method === "DELETE" ? undefined : draft.trim(),
      );
      if (method !== "DELETE" || editing === id) resetEditor();
      setConfirmDelete(undefined);
      setLoading(true);
      setLoadFailed(false);
      if (method === "POST") setPage(0);
      setRevision((value) => value + 1);
    } catch {
      setFailure(COPY.writeFailed);
    } finally {
      setPending(false);
    }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draft.trim())
      void act(editing === undefined ? "POST" : "PATCH", editing);
  };
  const startEdit = (comment: LiveComment) => {
    setConfirmDelete(undefined);
    setEditing(comment.id);
    setDraft(comment.content);
    document.getElementById("live-comment-input")?.focus();
  };

  return (
    <section
      id="comments"
      aria-labelledby="live-comments-heading"
      className="scroll-mt-24 rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6"
    >
      <h2
        id="live-comments-heading"
        className="flex items-center gap-2 text-lg font-bold text-ink"
      >
        <MessageSquare className="h-5 w-5 text-sage" aria-hidden="true" />
        {COPY.title}
      </h2>
      {hydrated && user ? (
        <form onSubmit={submit} className="mt-4 space-y-2" key={user.id}>
          <label className="sr-only" htmlFor="live-comment-input">
            {COPY.input}
          </label>
          <textarea
            id="live-comment-input"
            rows={3}
            required
            maxLength={2000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={COPY.placeholder}
            className="w-full rounded-md border border-line bg-page px-4 py-3 text-sm text-ink"
          />
          <div className="flex justify-end gap-2">
            {editing !== undefined && (
              <button
                type="button"
                className={BUTTON}
                onClick={resetEditor}
                disabled={pending}
              >
                {COPY.cancel}
              </button>
            )}
            <button
              type="submit"
              disabled={pending || !draft.trim()}
              className={BUTTON + " bg-lantern text-on-accent"}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {editing === undefined ? COPY.send : COPY.save}
            </button>
          </div>
        </form>
      ) : (
        hydrated && (
          <Link
            className={BUTTON + " mt-4"}
            href={`/dang-nhap?next=${encodeURIComponent(`/truyen/${slug}`)}`}
          >
            {COPY.login}
          </Link>
        )
      )}

      {failure && (
        <p role="alert" className="mt-3 text-sm text-error">
          {failure}
        </p>
      )}
      {loading && (
        <p role="status" className="mt-4 text-sm text-ink-secondary">
          {COPY.waiting}
        </p>
      )}
      {loadFailed && (
        <p role="alert" className="mt-3 text-sm text-error">
          {COPY.loadFailed}{" "}
          <button
            className={BUTTON}
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadFailed(false);
              setRevision((value) => value + 1);
            }}
          >
            {COPY.retry}
          </button>
        </p>
      )}
      {!loading && !loadFailed && result?.items.length === 0 && (
        <p className="mt-4 text-sm text-ink-secondary">{COPY.empty}</p>
      )}

      {!loading && !loadFailed && result && (
        <>
          <ul className="mt-4 space-y-3">
            {result.items.map((comment) => (
              <li
                key={comment.id}
                className="rounded-md border border-line bg-page/75 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-ink">
                    {comment.authorName}
                  </span>
                  <time
                    dateTime={comment.createdAt}
                    className="text-xs text-ink-muted"
                  >
                    {new Date(comment.createdAt).toLocaleString("vi-VN")}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-secondary">
                  {comment.content}
                </p>
                {user &&
                  (user.id === comment.authorId || user.role === "admin") && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      {confirmDelete === comment.id ? (
                        <>
                          <span>{COPY.confirm}</span>
                          <button
                            type="button"
                            className={BUTTON}
                            disabled={pending}
                            onClick={() => void act("DELETE", comment.id)}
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
                          {user.id === comment.authorId && (
                            <button
                              type="button"
                              disabled={pending}
                              className={BUTTON}
                              onClick={() => startEdit(comment)}
                            >
                              {COPY.edit}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={pending}
                            className={BUTTON}
                            onClick={() => setConfirmDelete(comment.id)}
                          >
                            {COPY.delete}
                          </button>
                        </>
                      )}
                    </div>
                  )}
              </li>
            ))}
          </ul>
          {(page > 0 || result.hasMore) && (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className={BUTTON}
                disabled={pending || page === 0}
                onClick={() => movePage(page - 1)}
              >
                {COPY.previous}
              </button>
              <button
                type="button"
                className={BUTTON}
                disabled={pending || !result.hasMore}
                onClick={() => movePage(page + 1)}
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
