"use client";

import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Headphones,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { PaginationControls, usePagedList } from "@/features/layout";
import type { AdminStoryStatus } from "../store/useAdminStore";
import {
  createAdminReview,
  deleteAdminReview,
  listAdminReviews,
  setAdminReviewHidden,
  setAdminReviewPublished,
  updateAdminReview,
  uploadReviewMediaFile,
  type AdminReviewRecord,
  type AdminReviewWritePayload,
} from "../utils/adminReviewsApi";
import {
  splitChapterParagraphs,
  validateSyncAgainstParagraphs,
} from "../utils/storyDraftUtils";

type StatusFilter = "all" | AdminStoryStatus;

interface ReviewFormState {
  editingId: number | null;
  bookTitle: string;
  bookAuthor: string;
  reviewTitle: string;
  slug: string;
  summary: string;
  contentText: string;
  whoIsItFor: string;
  affiliateUrl: string;
  affiliateLabel: string;
  durationSeconds: number;
  voice: string;
  isSyntheticVoice: boolean;
  audioKey: string | null;
  syncKey: string | null;
}

const EMPTY_FORM: ReviewFormState = {
  editingId: null,
  bookTitle: "",
  bookAuthor: "",
  reviewTitle: "",
  slug: "",
  summary: "",
  contentText: "",
  whoIsItFor: "",
  affiliateUrl: "",
  affiliateLabel: "",
  durationSeconds: 0,
  voice: "",
  isSyntheticVoice: false,
  audioKey: null,
  syncKey: null,
};

function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

const STATUS_BADGE: Record<AdminStoryStatus, string> = {
  published: "bg-sage-soft text-ink",
  draft: "bg-lantern-soft/70 text-ink",
  hidden: "bg-subtle text-ink-muted",
};

const STATUS_LABEL: Record<AdminStoryStatus, string> = {
  published: "Đã xuất bản",
  draft: "Bản nháp",
  hidden: "Đang ẩn",
};

export function AdminReviewsView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ReviewFormState>(EMPTY_FORM);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [syncFile, setSyncFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const load = useCallback(
    (page: number, signal: AbortSignal) => {
      const params = new URLSearchParams({
        limit: "20",
        offset: String(page * 20),
      });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (query.trim()) params.set("q", query.trim());
      return listAdminReviews(params, signal);
    },
    [query, statusFilter],
  );

  const { page, setPage, data, loading, refresh } = usePagedList(load, true, 200);
  const items = data?.items ?? [];
  const counts = data?.counts ?? { all: 0, published: 0, draft: 0, hidden: 0 };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setAudioFile(null);
    setSyncFile(null);
    setFeedback(null);
    setFormOpen(true);
  };

  const openEdit = (record: AdminReviewRecord) => {
    setForm({
      editingId: record.id,
      bookTitle: record.bookTitle,
      bookAuthor: record.bookAuthor,
      reviewTitle: record.reviewTitle,
      slug: record.slug,
      summary: record.summary,
      contentText: record.segments.map((s) => s.text).join("\n\n"),
      whoIsItFor: record.whoIsItFor,
      affiliateUrl: record.affiliateUrl ?? "",
      affiliateLabel: record.affiliateLabel ?? "",
      durationSeconds: record.durationSeconds,
      voice: record.voice ?? "",
      isSyntheticVoice: record.isSyntheticVoice,
      audioKey: record.audioKey,
      syncKey: record.syncKey,
    });
    setAudioFile(null);
    setSyncFile(null);
    setFeedback(null);
    setFormOpen(true);
  };

  const handleAudioChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setAudioFile(file);
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const probe = document.createElement("audio");
    probe.src = objectUrl;
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        setForm((prev) => ({
          ...prev,
          durationSeconds: Math.round(probe.duration * 100) / 100,
        }));
      }
      URL.revokeObjectURL(objectUrl);
    };
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    const paragraphs = splitChapterParagraphs(form.contentText);
    if (paragraphs.length === 0) {
      setFeedback({
        type: "error",
        text: "Vui lòng nhập ít nhất một đoạn nội dung bài review.",
      });
      return;
    }

    let segments = paragraphs.map((text, index) => ({
      id: `p${index + 1}`,
      text,
      startTime: 0,
      endTime: 0,
    }));

    if (syncFile) {
      const rawSync = await syncFile.text();
      const validation = validateSyncAgainstParagraphs(rawSync, paragraphs);
      if (!validation.valid || !validation.parsed) {
        setFeedback({ type: "error", text: validation.message });
        return;
      }
      segments = [...validation.parsed.segments];
    }

    const basePayload: AdminReviewWritePayload = {
      slug: form.slug.trim() || slugifyVietnamese(form.bookTitle),
      book_title: form.bookTitle.trim(),
      book_author: form.bookAuthor.trim(),
      review_title: form.reviewTitle.trim(),
      summary: form.summary.trim(),
      who_is_it_for: form.whoIsItFor.trim(),
      duration_seconds: form.durationSeconds,
      voice: form.voice.trim() || null,
      is_synthetic_voice: form.isSyntheticVoice,
      segments,
      audio_key: form.audioKey,
      sync_key: form.syncKey,
      cover_key: null,
      affiliate_url: form.affiliateUrl.trim() || null,
      affiliate_label: form.affiliateLabel.trim() || null,
    };

    setSaving(true);
    try {
      let saved = form.editingId
        ? await updateAdminReview(form.editingId, basePayload)
        : await createAdminReview(basePayload);

      if (audioFile || syncFile) {
        const nextAudioKey = audioFile
          ? await uploadReviewMediaFile(saved.id, "audio", audioFile)
          : saved.audioKey;
        const nextSyncKey = syncFile
          ? await uploadReviewMediaFile(saved.id, "sync", syncFile)
          : saved.syncKey;

        saved = await updateAdminReview(saved.id, {
          ...basePayload,
          audio_key: nextAudioKey,
          sync_key: nextSyncKey,
        });
      }

      setFeedback({
        type: "ok",
        text: form.editingId
          ? "Đã cập nhật bài review."
          : "Đã tạo bản nháp bài review mới.",
      });
      setFormOpen(false);
      refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Không thể lưu bài review lúc này.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (task: () => Promise<unknown>, okText: string) => {
    setFeedback(null);
    try {
      await task();
      setFeedback({ type: "ok", text: okText });
      refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        text:
          error instanceof Error ? error.message : "Thao tác không thành công.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Quản lý Review sách
          </h1>
          <p className="text-sm text-ink-secondary">
            Soạn bài review, tải audio đọc bài review và gắn liên kết affiliate tùy chọn.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-ink px-4 text-sm font-semibold text-page hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Viết review mới</span>
        </button>
      </header>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-error/40 bg-error/10 text-error"
              : "border-sage/40 bg-sage-soft/50 text-ink"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-soft)]"
        >
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="font-serif text-lg font-bold text-ink">
              {form.editingId ? "Chỉnh sửa bài review" : "Tạo bài review sách mới"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-sm font-medium text-ink-secondary hover:text-ink"
            >
              Đóng
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-ink">Tên sách *</span>
              <input
                required
                value={form.bookTitle}
                onChange={(e) => {
                  const bookTitle = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    bookTitle,
                    slug:
                      prev.editingId || prev.slug
                        ? prev.slug
                        : slugifyVietnamese(bookTitle),
                  }));
                }}
                placeholder="Ví dụ: Đắc Nhân Tâm"
                className="h-11 w-full rounded-xl border border-line bg-page px-3 text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-ink">Tác giả *</span>
              <input
                required
                value={form.bookAuthor}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bookAuthor: e.target.value }))
                }
                placeholder="Ví dụ: Dale Carnegie"
                className="h-11 w-full rounded-xl border border-line bg-page px-3 text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Tiêu đề bài review *</span>
              <input
                required
                value={form.reviewTitle}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, reviewTitle: e.target.value }))
                }
                placeholder="Ví dụ: Thử áp dụng Đắc Nhân Tâm ngoài đời thực..."
                className="h-11 w-full rounded-xl border border-line bg-page px-3 text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Đường dẫn (slug) *</span>
              <input
                required
                pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: e.target.value }))
                }
                placeholder="dac-nhan-tam"
                className="h-11 w-full rounded-xl border border-line bg-page px-3 font-mono text-sm text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Tóm tắt ngắn *</span>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, summary: e.target.value }))
                }
                className="w-full rounded-xl border border-line bg-page p-3 text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-ink">
                Nội dung bài review (cách đoạn bằng một dòng trống) *
              </span>
              <textarea
                required
                rows={8}
                value={form.contentText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, contentText: e.target.value }))
                }
                className="w-full rounded-xl border border-line bg-page p-3 font-serif text-base leading-relaxed text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Cuốn này hợp với ai? *</span>
              <textarea
                required
                rows={3}
                value={form.whoIsItFor}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, whoIsItFor: e.target.value }))
                }
                className="w-full rounded-xl border border-line bg-page p-3 text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-ink">
                Link affiliate (tùy chọn)
              </span>
              <input
                type="url"
                value={form.affiliateUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, affiliateUrl: e.target.value }))
                }
                placeholder="https://..."
                className="h-11 w-full rounded-xl border border-line bg-page px-3 text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-ink">
                Nhãn nút affiliate (mặc định: Xem sách)
              </span>
              <input
                value={form.affiliateLabel}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, affiliateLabel: e.target.value }))
                }
                placeholder="Xem sách"
                className="h-11 w-full rounded-xl border border-line bg-page px-3 text-ink"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-ink">
                Audio bài review (.mp3, tùy chọn)
              </span>
              <input
                type="file"
                accept="audio/mpeg,audio/*"
                onChange={handleAudioChange}
                className="block w-full text-xs text-ink-secondary"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-ink">
                File sync.json (tùy chọn)
              </span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={(e) => setSyncFile(e.target.files?.[0] ?? null)}
                className="block w-full text-xs text-ink-secondary"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-ink">Thời lượng (giây)</span>
              <input
                type="number"
                min={0}
                step="0.1"
                value={form.durationSeconds}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    durationSeconds: Number(e.target.value) || 0,
                  }))
                }
                className="h-11 w-full rounded-xl border border-line bg-page px-3 text-ink"
              />
            </label>

            <label className="flex items-center gap-2 pt-6 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.isSyntheticVoice}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isSyntheticVoice: e.target.checked,
                  }))
                }
              />
              <span>Giọng đọc tổng hợp</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[var(--touch-min)] rounded-pill border border-line px-4 text-sm font-semibold text-ink"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[var(--touch-min)] rounded-pill bg-ink px-5 text-sm font-semibold text-page disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu bài review"}
            </button>
          </div>
        </form>
      )}

      {/* Bộ lọc trạng thái & tìm kiếm */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "Tất cả"],
              ["published", "Đã xuất bản"],
              ["draft", "Bản nháp"],
              ["hidden", "Đang ẩn"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPage(0);
                setStatusFilter(key);
              }}
              className={`min-h-[38px] rounded-pill border px-3.5 text-xs font-semibold transition-colors ${
                statusFilter === key
                  ? "border-sage bg-sage-soft text-ink"
                  : "border-line bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {label} ({counts[key] ?? 0})
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setPage(0);
              setQuery(e.target.value);
            }}
            placeholder="Tìm sách, tác giả..."
            className="h-10 w-full rounded-pill border border-line bg-surface pr-3 pl-9 text-sm text-ink"
          />
        </div>
      </div>

      {/* Danh sách */}
      <div className="space-y-3">
        {loading && items.length === 0 ? (
          <p className="text-sm text-ink-secondary">Đang tải danh sách...</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-6 text-center text-sm text-ink-secondary">
            Chưa có bài review nào. Nhấn &ldquo;Viết review mới&rdquo; để bắt đầu.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[item.status]}`}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                  <span className="text-xs font-medium text-ink-muted">
                    {item.bookTitle} — {item.bookAuthor}
                  </span>
                  {item.hasAudio && (
                    <span className="inline-flex items-center gap-1 text-xs text-sage">
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      Có audio
                    </span>
                  )}
                  {item.affiliateUrl && (
                    <span className="text-xs text-ink-secondary">
                      • Có link affiliate
                    </span>
                  )}
                </div>
                <p className="font-serif text-base font-bold text-ink">
                  {item.reviewTitle}
                </p>
                <p className="text-xs text-ink-muted">
                  Cập nhật: {item.updatedAtLabel}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill border border-line px-3 text-xs font-semibold text-ink hover:bg-page"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sửa</span>
                </button>

                {item.status !== "published" ? (
                  <button
                    type="button"
                    onClick={() =>
                      void handleAction(
                        () => setAdminReviewPublished(item.id, true),
                        "Đã xuất bản bài review.",
                      )
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill bg-sage-soft px-3 text-xs font-semibold text-ink"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xuất bản</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      void handleAction(
                        () => setAdminReviewPublished(item.id, false),
                        "Đã chuyển bài review về bản nháp.",
                      )
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill border border-line px-3 text-xs font-semibold text-ink-secondary"
                  >
                    <span>Gỡ xuất bản</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    void handleAction(
                      () =>
                        setAdminReviewHidden(item.id, item.status !== "hidden"),
                      item.status === "hidden"
                        ? "Đã hiện lại bài review."
                        : "Đã ẩn bài review.",
                    )
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill border border-line px-3 text-xs font-semibold text-ink-secondary"
                >
                  {item.status === "hidden" ? (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{item.status === "hidden" ? "Hiện" : "Ẩn"}</span>
                </button>

                {item.status === "published" && (
                  <Link
                    href={`/review-sach/${item.slug}`}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-pill border border-line px-3 text-xs font-semibold text-sage"
                  >
                    <span>Xem</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() =>
                    void handleAction(
                      () => deleteAdminReview(item.id),
                      "Đã xóa bài review.",
                    )
                  }
                  aria-label={`Xóa ${item.bookTitle}`}
                  className="inline-flex min-h-[38px] items-center rounded-pill border border-line px-2.5 text-xs text-error hover:bg-error/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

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
