"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Lock, MessageSquare, Send } from "lucide-react";
import { useAuthStore } from "@/features/auth";
import type { StoryComment } from "../types/story";

interface StoryCommentsSectionProps {
  readonly initialComments: readonly StoryComment[];
}

export function StoryCommentsSection({
  initialComments,
}: StoryCommentsSectionProps) {
  const { user, hasHydrated } = useAuthStore();
  const isLoggedIn = hasHydrated && user !== null;

  const [comments, setComments] =
    useState<readonly StoryComment[]>(initialComments);
  const [draft, setDraft] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !user) {
      return;
    }

    const newComment: StoryComment = {
      id: `comment-${Date.now()}`,
      authorName: user.name,
      createdAtLabel: "Vừa xong",
      content: trimmed,
    };

    setComments((prev) => [newComment, ...prev]);
    setDraft("");
  };

  return (
    <section
      aria-labelledby="comments-heading"
      className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="comments-heading"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-ink"
        >
          <MessageSquare className="h-5 w-5 text-sage" aria-hidden="true" />
          <span>Bình luận ({comments.length})</span>
        </h2>
      </div>

      {/* Form viết bình luận */}
      {isLoggedIn ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label htmlFor="comment-input" className="sr-only">
            Viết cảm nhận của bạn về truyện
          </label>
          <textarea
            id="comment-input"
            rows={3}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Chia sẻ cảm nhận của bạn về câu chuyện này..."
            className="w-full rounded-md border border-line bg-page px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-5 text-xs font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gửi bình luận</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-page px-4 py-3">
          <p className="text-xs text-ink-secondary">
            Đăng nhập để để lại bình luận và trao đổi cùng các độc giả khác.
          </p>
          <Link
            href="/dang-nhap"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
          >
            <Lock className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            <span>Đăng nhập</span>
          </Link>
        </div>
      )}

      {/* Danh sách bình luận */}
      <ul className="mt-6 space-y-3">
        {comments.map((comment) => (
          <li
            key={comment.id}
            className="rounded-md border border-line bg-page/75 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-sage-soft text-xs font-bold text-ink"
                >
                  {comment.authorName.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-bold text-ink">
                  {comment.authorName}
                </span>
              </div>
              <span className="text-xs text-ink-muted">
                {comment.createdAtLabel}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              {comment.content}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
