"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileAudio,
  FileText,
  RotateCcw,
  Upload,
  XCircle,
} from "lucide-react";
import { usePlayerStore } from "@/features/player";
import type { RightsType } from "@/features/stories";
import { type AdminMood, useAdminStore } from "../store/useAdminStore";
import { adminRequest, object, STORIES_PATH, text } from "../utils/adminApi";
import { keepsExistingAudio, publishStory } from "../utils/publishStory";
import {
  splitChapterParagraphs,
  validateSyncAgainstParagraphs,
} from "../utils/storyDraftUtils";

const STEPS = [
  { id: 1 as const, label: "1. Thông tin" },
  { id: 2 as const, label: "2. Nội dung" },
  { id: 3 as const, label: "3. Audio" },
  { id: 4 as const, label: "4. Xem trước & xuất bản" },
];

const COVER_PRESETS = [
  { label: "Hiên nhà mưa", url: "/covers/ngon-den-duoi-hien-mua.jpg" },
  { label: "Toa tàu đêm", url: "/covers/chuyen-tau-cuoi-mua.jpg" },
  { label: "Gác mái cũ", url: "/covers/can-gac-nha-cu.jpg" },
] as const;

export function AdminStoryWizardView() {
  const router = useRouter();
  const {
    draft,
    updateDraft,
    resetDraft,
    audioFile,
    coverFile,
    setAudioFile,
    setCoverFile,
  } = useAdminStore();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const previewAudio = useRef<string | null>(null);
  const active = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      const player = usePlayerStore.getState();
      if (player.currentTrack?.storyId === "admin-preview") player.clearTrack();
      if (previewAudio.current) URL.revokeObjectURL(previewAudio.current);
    };
  }, []);
  useEffect(
    () => () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    },
    [coverPreview],
  );

  const paragraphs = useMemo(
    () => splitChapterParagraphs(draft.rawContent),
    [draft.rawContent],
  );

  const syncCheck = useMemo(() => {
    if (!draft.syncRawJson.trim()) {
      return null;
    }
    return validateSyncAgainstParagraphs(draft.syncRawJson, paragraphs);
  }, [draft.syncRawJson, paragraphs]);

  const checklist = {
    hasTitle: draft.title.trim().length > 0,
    hasCover: draft.coverFileName
      ? Boolean(coverFile)
      : Boolean(draft.coverUrl.trim()),
    hasRights: Boolean(draft.rightsType),
    hasSource: draft.sourceNote.trim().length > 0,
    hasContent: paragraphs.length > 0,
    audioMatched:
      !draft.readOnly &&
      (Boolean(audioFile && syncCheck?.valid && !draft.sampleSync) ||
        (!draft.audioFileName && keepsExistingAudio(draft, paragraphs))),
  };

  // Truyện chưa có audio vẫn xuất bản được ở dạng chỉ đọc
  const canPublish =
    checklist.hasTitle &&
    checklist.hasCover &&
    checklist.hasRights &&
    checklist.hasSource &&
    checklist.hasContent &&
    draft.author.trim().length > 0 &&
    draft.chapterTitle.trim().length > 0 &&
    (!coverFile || draft.coverNote.trim().length > 0) &&
    (checklist.audioMatched ||
      draft.readOnly ||
      !(draft.audioKey || draft.audioFileName || draft.syncRawJson));

  const handleTxtUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const text = await file.text();
    updateDraft({ rawContent: text });
  };

  const handleAudioFile = (file: File | undefined) => {
    if (!file) {
      return;
    }
    if (!file.name.toLowerCase().endsWith(".mp3")) {
      setError("Hãy chọn file MP3.");
      return;
    }
    setError("");
    setAudioFile(file);
    updateDraft({ audioFileName: file.name, readOnly: false });
  };

  const handleSyncFile = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    const raw = await file.text();
    updateDraft({
      syncFileName: file.name,
      syncRawJson: raw,
      sampleSync: false,
      readOnly: false,
    });
  };

  const handleDropFiles = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files);
    for (const file of files) {
      if (file.name.endsWith(".mp3") || file.type.startsWith("audio/")) {
        handleAudioFile(file);
      } else if (file.name.endsWith(".json")) {
        await handleSyncFile(file);
      }
    }
  };

  const handleGenerateSampleSync = () => {
    const sample = {
      version: 1,
      chapterId: "chapter-01",
      voice: "vi-VN-HoaiMyNeural",
      duration: paragraphs.length * 15,
      segments: paragraphs.map((text, index) => ({
        id: `p${String(index + 1).padStart(3, "0")}`,
        text,
        startTime: index * 15,
        endTime: (index + 1) * 15,
      })),
    };
    updateDraft({
      syncFileName: "sync.json",
      syncRawJson: JSON.stringify(sample, null, 2),
      sampleSync: true,
    });
  };

  const handleCover = (file: File | undefined) => {
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
    updateDraft({ coverNote: "", coverFileName: file.name });
  };

  const handlePreview = async () => {
    setError("");
    try {
      let url: string;
      if (audioFile) {
        if (previewAudio.current) URL.revokeObjectURL(previewAudio.current);
        url = URL.createObjectURL(audioFile);
        previewAudio.current = url;
      } else if (draft.editingId && draft.audioKey) {
        const media = object(
          await adminRequest(
            `${STORIES_PATH}/${draft.editingId}/chapters/${draft.chapterNumber}/media`,
          ),
        );
        url = text(media.audio_url);
      } else return;
      if (!active.current) return;
      usePlayerStore.getState().selectTrack({
        storyId: "admin-preview",
        title: draft.title,
        chapterTitle: draft.chapterTitle,
        rightsLabel: "Nghe th?",
        durationLabel: "00:00",
        audioUrl: url,
        isSyntheticVoice: draft.isSyntheticVoice,
      });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Chưa thể nghe thử audio.",
      );
    }
  };

  const handlePublish = async () => {
    if (!canPublish || pending) return;
    setPending(true);
    setError("");
    try {
      await publishStory(draft, coverFile, audioFile, (patch) => {
        if (useAdminStore.getState().draft === draft) updateDraft(patch);
      });
      if (active.current) {
        resetDraft();
        router.push("/admin");
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Chưa thể xuất bản truyện.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {draft.editingId ? "Chỉnh sửa truyện" : "Soạn và xuất bản truyện"}
          </h1>
          <p className="mt-1 text-xs text-ink-secondary">
            Bản nháp được tự động lưu trên trình duyệt trong lúc soạn.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCoverPreview("");
            resetDraft();
          }}
          disabled={pending}
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tạo nháp mới</span>
        </button>
      </header>

      {/* Thanh 4 bước */}
      <nav aria-label="Các bước xuất bản" className="grid gap-2 sm:grid-cols-4">
        {STEPS.map((item) => {
          const active = draft.step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => updateDraft({ step: item.id })}
              aria-current={active ? "step" : undefined}
              className={`min-h-[var(--touch-min)] rounded-md border px-3 text-left text-xs font-semibold transition-colors ${
                active
                  ? "border-sage bg-sage-soft text-ink"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Nội dung từng bước */}
      <section className="rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        {error && (
          <p className="mb-4 text-sm text-error" role="alert">
            {error}
          </p>
        )}
        <fieldset disabled={pending} className="min-w-0">
          {draft.step === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-ink">Thông tin tác phẩm</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="draft-title"
                    className="block text-xs font-semibold text-ink"
                  >
                    Tên truyện *
                  </label>
                  <input
                    id="draft-title"
                    type="text"
                    value={draft.title}
                    onChange={(e) => updateDraft({ title: e.target.value })}
                    placeholder="Ví dụ: Ngọn Đèn Dưới Hiên Nhà Mưa"
                    className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="draft-author"
                    className="block text-xs font-semibold text-ink"
                  >
                    Tác giả *
                  </label>
                  <input
                    id="draft-author"
                    type="text"
                    value={draft.author}
                    onChange={(e) => updateDraft({ author: e.target.value })}
                    placeholder="Wicktale Studio"
                    className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="draft-mood"
                    className="block text-xs font-semibold text-ink"
                  >
                    Mood
                  </label>
                  <select
                    id="draft-mood"
                    value={draft.mood}
                    onChange={(e) =>
                      updateDraft({ mood: e.target.value as AdminMood })
                    }
                    className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
                  >
                    <option value="folk">Folk (Cổ tích &amp; Dân gian)</option>
                    <option value="noir">
                      Noir (Hiện thực &amp; Trinh thám)
                    </option>
                    <option value="horror">
                      Horror (Kinh dị &amp; Tâm lý)
                    </option>
                    <option value="classic">Kinh điển</option>
                    <option value="drama">Chính kịch</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="draft-rights"
                    className="block text-xs font-semibold text-ink"
                  >
                    Loại quyền *
                  </label>
                  <select
                    id="draft-rights"
                    value={draft.rightsType}
                    onChange={(e) =>
                      updateDraft({ rightsType: e.target.value as RightsType })
                    }
                    className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
                  >
                    <option value="original">Tự biên soạn (Original)</option>
                    <option value="public_domain">Public Domain</option>
                    <option value="licensed">Được cấp phép (Licensed)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="draft-source"
                  className="block text-xs font-semibold text-ink"
                >
                  Nguồn văn bản &amp; người dịch (nếu có) *
                </label>
                <input
                  id="draft-source"
                  type="text"
                  value={draft.sourceNote}
                  onChange={(e) => updateDraft({ sourceNote: e.target.value })}
                  placeholder="Ghi rõ nguồn văn bản, bản quyền và người dịch"
                  className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink">Ảnh bìa *</p>
                <div className="flex flex-wrap items-center gap-3">
                  {COVER_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setCoverFile(null);
                        setCoverPreview("");
                        updateDraft({
                          coverUrl: preset.url,
                          coverKey: null,
                          coverFileName: undefined,
                          coverNote:
                            "Ảnh minh họa tạo riêng cho Wicktale Studio.",
                        });
                      }}
                      className={`inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border px-3.5 text-xs font-semibold ${
                        draft.coverUrl === preset.url
                          ? "border-sage bg-sage-soft text-ink"
                          : "border-line bg-page text-ink-secondary hover:text-ink"
                      }`}
                    >
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <label className="block space-y-1 text-sm font-medium text-ink">
                <span>Tóm tắt</span>
                <textarea
                  className="w-full rounded-md border border-line bg-page p-2"
                  maxLength={10000}
                  value={draft.summary}
                  onChange={(event) =>
                    updateDraft({ summary: event.target.value })
                  }
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 text-sm font-medium text-ink">
                  <label className="inline-flex cursor-pointer">
                    <input
                      type="file"
                      accept="image/webp,image/png,image/jpeg"
                      className="peer sr-only"
                      onChange={(event) => {
                        handleCover(event.currentTarget.files?.[0]);
                        event.currentTarget.value = "";
                      }}
                    />
                    <span className="inline-flex min-h-[var(--touch-min)] items-center rounded-pill border border-line bg-sage-soft px-4 font-semibold hover:bg-lantern-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sage">
                      {coverFile ? "Đổi ảnh bìa" : "Chọn ảnh bìa"}
                    </span>
                  </label>
                  {coverFile && (
                    <p
                      role="status"
                      className="break-all text-xs text-ink-secondary"
                    >
                      Đã chọn {coverFile.name}. Ảnh sẽ được tải lên khi xuất
                      bản.
                    </p>
                  )}
                  {draft.coverFileName && !coverFile && (
                    <span className="block text-xs text-ink-secondary">
                      Chọn lại ảnh bìa sau khi mở lại bản nháp.
                    </span>
                  )}
                </div>
                <label className="space-y-1 text-sm font-medium text-ink">
                  <span>Nguồn và giấy phép ảnh bìa</span>
                  <input
                    className="w-full rounded-md border border-line bg-page p-2"
                    value={draft.coverNote}
                    onChange={(event) =>
                      updateDraft({ coverNote: event.target.value })
                    }
                  />
                </label>
              </div>
            </div>
          )}

          {draft.step === 2 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink">Nội dung chương</h2>
                <label className="inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink hover:bg-sage-soft">
                  <FileText
                    className="h-3.5 w-3.5 text-sage"
                    aria-hidden="true"
                  />
                  <span>Tải file .txt</span>
                  <input
                    type="file"
                    accept=".txt,text/plain"
                    onChange={handleTxtUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="draft-chapter-title"
                  className="block text-xs font-semibold text-ink"
                >
                  Tiêu đề chương
                </label>
                <input
                  id="draft-chapter-title"
                  type="text"
                  value={draft.chapterTitle}
                  onChange={(e) =>
                    updateDraft({ chapterTitle: e.target.value })
                  }
                  className="h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="draft-content"
                  className="block text-xs font-semibold text-ink"
                >
                  Dán văn bản (hệ thống tự tách đoạn theo dòng trống) *
                </label>
                <textarea
                  id="draft-content"
                  rows={8}
                  value={draft.rawContent}
                  onChange={(e) => updateDraft({ rawContent: e.target.value })}
                  placeholder="Dán nội dung chương vào đây..."
                  className="w-full rounded-md border border-line bg-page p-4 text-sm leading-relaxed text-ink focus:border-line-strong focus:outline-none"
                />
              </div>

              <div className="space-y-2 border-t border-line pt-4">
                <p className="text-xs font-semibold text-ink">
                  Xem trước tách đoạn ({paragraphs.length} đoạn)
                </p>
                {paragraphs.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    Chưa có đoạn văn nào được tách.
                  </p>
                ) : (
                  <ol className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {paragraphs.map((text, index) => (
                      <li
                        key={index}
                        className="rounded-md bg-page px-3.5 py-2.5 text-sm text-ink-secondary"
                      >
                        <span className="mr-2 font-semibold text-sage">
                          #{index + 1}
                        </span>
                        {text}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          )}

          {draft.step === 3 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Tải audio.mp3 và sync.json
                  </h2>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Không bắt buộc: có thể bỏ qua bước này để xuất bản dạng chỉ
                    đọc.
                  </p>
                </div>
                {paragraphs.length > 0 && (
                  <button
                    type="button"
                    onClick={handleGenerateSampleSync}
                    className="inline-flex min-h-[var(--touch-min)] items-center rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink hover:bg-sage-soft"
                  >
                    Tạo sync.json mẫu khớp văn bản
                  </button>
                )}
              </div>

              {/* Vùng kéo thả */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropFiles}
                className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line-strong bg-page/60 p-8 text-center"
              >
                <Upload className="h-6 w-6 text-sage" aria-hidden="true" />
                <p className="text-sm font-semibold text-ink">
                  Kéo thả file audio.mp3 và sync.json vào đây
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <label className="inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-2 rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-sage-soft">
                    <FileAudio
                      className="h-4 w-4 text-lantern"
                      aria-hidden="true"
                    />
                    <span>{draft.audioFileName || "Chọn audio.mp3"}</span>
                    <input
                      type="file"
                      accept="audio/*,.mp3"
                      onChange={(e) => handleAudioFile(e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>

                  <label className="inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-2 rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-sage-soft">
                    <FileText
                      className="h-4 w-4 text-sage"
                      aria-hidden="true"
                    />
                    <span>{draft.syncFileName || "Chọn sync.json"}</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={(e) => void handleSyncFile(e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Kết quả kiểm tra khớp văn bản */}
              {syncCheck && (
                <div
                  className={`flex items-start gap-2.5 rounded-md border p-4 text-sm ${
                    syncCheck.valid
                      ? "border-sage bg-sage-soft/50 text-ink"
                      : "border-lantern bg-lantern-soft/35 text-ink"
                  }`}
                >
                  {syncCheck.valid ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-sage"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-lantern"
                      aria-hidden="true"
                    />
                  )}
                  <span>{syncCheck.message}</span>
                </div>
              )}
              <label className="flex min-h-[var(--touch-min)] items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draft.readOnly}
                  onChange={(event) =>
                    updateDraft({ readOnly: event.target.checked })
                  }
                />
                Xuất bản chương này ở dạng chỉ đọc
              </label>
              {(draft.audioKey || audioFile) && (
                <label className="flex min-h-[var(--touch-min)] items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={draft.isSyntheticVoice}
                    onChange={(event) =>
                      updateDraft({ isSyntheticVoice: event.target.checked })
                    }
                  />
                  Giọng đọc tổng hợp
                </label>
              )}
              {draft.sampleSync && (
                <p className="text-xs text-ink-secondary">
                  Sync mẫu dùng để xem trước. Hãy tải sync.json thật để xuất bản
                  kèm audio.
                </p>
              )}
              {draft.audioFileName && !audioFile && (
                <p className="text-xs text-ink-secondary">
                  Chọn lại file MP3 sau khi mở lại bản nháp.
                </p>
              )}
            </div>
          )}

          {draft.step === 4 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-ink">
                Xem trước và xuất bản
              </h2>

              {/* Xem trước như người dùng */}
              <div className="grid gap-6 border-b border-line pb-6 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <div className="relative h-48 w-36 overflow-hidden rounded-md border border-line bg-sage-soft">
                  <Image
                    src={coverPreview || draft.coverUrl}
                    unoptimized={
                      Boolean(coverPreview) ||
                      draft.coverUrl.startsWith("https://")
                    }
                    alt="Xem trước ảnh bìa"
                    fill
                    sizes="144px"
                    className="object-cover"
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-ink">
                    {draft.title || "Chưa đặt tên truyện"}
                  </h3>
                  <p className="text-sm text-ink-secondary">
                    {draft.author} · {draft.chapterTitle}
                  </p>
                  {(audioFile || draft.audioKey) && !draft.readOnly && (
                    <button
                      type="button"
                      onClick={handlePreview}
                      className="min-h-[var(--touch-min)] rounded-pill border border-line px-4 text-sm text-sage"
                    >
                      Nghe thử audio
                    </button>
                  )}
                  <div className="mt-3 max-h-40 space-y-2 overflow-y-auto rounded-md bg-page p-3 font-serif text-sm leading-relaxed text-ink">
                    {paragraphs.length > 0 ? (
                      paragraphs.map((p, i) => <p key={i}>{p}</p>)
                    ) : (
                      <p className="font-sans text-ink-muted">
                        Chưa có nội dung chương.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Danh sách kiểm tra */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-ink">
                  Danh sách kiểm tra trước khi xuất bản
                </h3>
                <ul className="grid gap-2 text-sm sm:grid-cols-2">
                  {[
                    { ok: checklist.hasTitle, label: "Tên truyện" },
                    { ok: checklist.hasCover, label: "Ảnh bìa" },
                    { ok: checklist.hasSource, label: "Nguồn văn bản" },
                    { ok: checklist.hasRights, label: "Loại quyền" },
                    {
                      ok: checklist.hasContent,
                      label: `Nội dung chương (${paragraphs.length} đoạn)`,
                    },
                    {
                      ok: checklist.audioMatched,
                      label: checklist.audioMatched
                        ? "Audio & sync.json khớp"
                        : "Chưa có audio (xuất bản dạng chỉ đọc)",
                      optional: true,
                    },
                  ].map((item) => (
                    <li key={item.label} className="flex items-center gap-2">
                      {item.ok ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-sage"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className={`h-4 w-4 shrink-0 ${
                            item.optional ? "text-ink-muted" : "text-lantern"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={item.ok ? "text-ink" : "text-ink-secondary"}
                      >
                        {item.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Điều hướng bước */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <button
              type="button"
              disabled={draft.step === 1}
              onClick={() =>
                updateDraft({
                  step: Math.max(1, draft.step - 1) as 1 | 2 | 3 | 4,
                })
              }
              className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Bước trước</span>
            </button>

            {draft.step < 4 ? (
              <button
                type="button"
                onClick={() =>
                  updateDraft({
                    step: Math.min(4, draft.step + 1) as 1 | 2 | 3 | 4,
                  })
                }
                className="inline-flex min-h-[var(--touch-min)] items-center gap-1.5 rounded-pill bg-sage-soft px-5 text-xs font-bold text-ink transition-colors hover:opacity-90"
              >
                <span>Tiếp tục</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canPublish}
                onClick={handlePublish}
                className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill bg-lantern px-6 text-sm font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>
                  {pending ? "Đang tải lên và xuất bản…" : "Xuất bản"}
                </span>
              </button>
            )}
          </div>
        </fieldset>
      </section>
    </div>
  );
}
