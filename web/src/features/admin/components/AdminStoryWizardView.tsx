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
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { usePlayerStore } from "@/features/player";
import selectStyles from "@/styles/selectPicker.module.css";
import {
  genreLabels,
  legacyGenreLabels,
  type RightsType,
} from "@/features/stories";
import { ClassificationFields } from "./ClassificationFields";
import {
  type AdminMood,
  createEmptyChapter,
  useAdminStore,
} from "../store/useAdminStore";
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

const genreMoods: Readonly<Partial<Record<string, AdminMood>>> = {
  "co-tich": "folk",
  "dan-gian": "folk",
  "doi-thuong": "folk",
  "hien-thuc": "noir",
  "hien-thuc-xa-hoi": "noir",
  "trinh-tham": "noir",
  "tam-ly": "horror",
  "kinh-di": "horror",
  drama: "drama",
};

export function AdminStoryWizardView() {
  const router = useRouter();
  const {
    draft,
    updateDraft,
    setActiveChapter,
    addChapter,
    removeChapter,
    updateActiveChapter,
    resetDraft,
    chapterAudioFiles,
    coverFile,
    setChapterAudioFile,
    setCoverFile,
  } = useAdminStore();

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const previewAudio = useRef<string | null>(null);
  const active = useRef(false);

  const activeChapter =
    draft.chapters[draft.activeChapterIndex] ??
    draft.chapters[0] ??
    createEmptyChapter(1);
  const activeAudioFile = chapterAudioFiles[activeChapter.number] ?? null;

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
    () => splitChapterParagraphs(activeChapter.rawContent),
    [activeChapter.rawContent],
  );

  const syncCheck = useMemo(() => {
    if (!activeChapter.syncRawJson.trim()) {
      return null;
    }
    return validateSyncAgainstParagraphs(activeChapter.syncRawJson, paragraphs);
  }, [activeChapter.syncRawJson, paragraphs]);

  const chapterChecks = useMemo(
    () =>
      draft.chapters.map((chapter) => {
        const chParagraphs = splitChapterParagraphs(chapter.rawContent);
        const chAudioFile = chapterAudioFiles[chapter.number] ?? null;
        const chSyncValid = chapter.syncRawJson.trim()
          ? validateSyncAgainstParagraphs(chapter.syncRawJson, chParagraphs)
              .valid
          : false;
        const audioMatched =
          !chapter.readOnly &&
          (Boolean(chAudioFile && chSyncValid && !chapter.sampleSync) ||
            (!chapter.audioFileName &&
              keepsExistingAudio(chapter, chParagraphs)));
        const audioReady =
          audioMatched ||
          chapter.readOnly ||
          !(chapter.audioKey || chapter.audioFileName || chapter.syncRawJson);
        return {
          hasTitle: chapter.title.trim().length > 0,
          hasContent: chParagraphs.length > 0,
          audioMatched,
          audioReady,
        };
      }),
    [chapterAudioFiles, draft.chapters],
  );

  const checklist = {
    hasTitle: draft.title.trim().length > 0,
    hasCover: draft.coverFileName
      ? Boolean(coverFile)
      : Boolean(draft.coverUrl.trim()),
    hasRights: Boolean(draft.rightsType),
    hasSource: draft.sourceNote.trim().length > 0,
    hasContent: chapterChecks.every((c) => c.hasContent && c.hasTitle),
    audioMatched: chapterChecks.every((c) => c.audioMatched),
    allAudioReady: chapterChecks.every((c) => c.audioReady),
  };

  // Truyện chưa có audio vẫn xuất bản được ở dạng chỉ đọc
  const canPublish =
    checklist.hasTitle &&
    checklist.hasCover &&
    checklist.hasRights &&
    checklist.hasSource &&
    checklist.hasContent &&
    draft.author.trim().length > 0 &&
    (!coverFile || draft.coverNote.trim().length > 0) &&
    checklist.allAudioReady;

  const handleTxtUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const content = await file.text();
    updateActiveChapter({ rawContent: content });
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
    setChapterAudioFile(activeChapter.number, file);
    updateActiveChapter({ audioFileName: file.name, readOnly: false });
  };

  const handleSyncFile = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    const raw = await file.text();
    updateActiveChapter({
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
      chapterId: `chapter-${String(activeChapter.number).padStart(2, "0")}`,
      voice: "vi-VN-HoaiMyNeural",
      duration: paragraphs.length * 15,
      segments: paragraphs.map((paragraph, index) => ({
        id: `p${String(index + 1).padStart(3, "0")}`,
        text: paragraph,
        startTime: index * 15,
        endTime: (index + 1) * 15,
      })),
    };
    updateActiveChapter({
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
      if (activeAudioFile) {
        if (previewAudio.current) URL.revokeObjectURL(previewAudio.current);
        url = URL.createObjectURL(activeAudioFile);
        previewAudio.current = url;
      } else if (draft.editingId && activeChapter.audioKey) {
        const media = object(
          await adminRequest(
            `${STORIES_PATH}/${draft.editingId}/chapters/${activeChapter.number}/media`,
          ),
        );
        url = text(media.audio_url);
      } else return;
      if (!active.current) return;
      usePlayerStore.getState().selectTrack({
        storyId: "admin-preview",
        title: draft.title,
        chapterTitle: activeChapter.title,
        rightsLabel: "Nghe thử",
        durationLabel: "00:00",
        audioUrl: url,
        isSyntheticVoice: activeChapter.isSyntheticVoice,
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
      await publishStory(draft, coverFile, chapterAudioFiles, (patch) => {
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

  const renderChapterSwitcher = (allowAddAndRemove: boolean) => (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-page/70 p-2.5">
      <div
        role="tablist"
        aria-label="Danh sách chương đang soạn"
        className="flex flex-wrap items-center gap-1.5"
      >
        {draft.chapters.map((chapter, index) => {
          const selected = index === draft.activeChapterIndex;
          return (
            <button
              key={chapter.number}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveChapter(index)}
              className={`min-h-[38px] rounded-pill px-3.5 text-xs font-semibold transition-colors ${
                selected
                  ? "bg-sage-soft text-ink"
                  : "bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              Chương {chapter.number}
            </button>
          );
        })}

        {allowAddAndRemove && (
          <button
            type="button"
            onClick={addChapter}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-pill border border-dashed border-line-strong px-3 text-xs font-semibold text-sage transition-colors hover:bg-sage-soft/50 hover:text-ink"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thêm chương</span>
          </button>
        )}
      </div>

      {allowAddAndRemove && draft.chapters.length > 1 && (
        <button
          type="button"
          onClick={() => removeChapter(draft.activeChapterIndex)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-lantern-soft/40 hover:text-ink"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Xóa chương {activeChapter.number}</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {draft.editingId ? "Chỉnh sửa truyện" : "Soạn và xuất bản truyện"}
          </h1>
          <p className="mt-1 text-xs text-ink-secondary">
            Bản nháp được tự động lưu trên trình duyệt trong lúc soạn (
            {draft.chapters.length} chương).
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
          const isCurrentStep = draft.step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => updateDraft({ step: item.id })}
              aria-current={isCurrentStep ? "step" : undefined}
              className={`min-h-[var(--touch-min)] rounded-md border px-3 text-left text-xs font-semibold transition-colors ${
                isCurrentStep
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
                    htmlFor="draft-genre"
                    className="block text-xs font-semibold text-ink"
                  >
                    Thể loại
                  </label>
                  <select
                    id="draft-genre"
                    value={draft.genreId}
                    onChange={(e) => {
                      const nextGenreId = e.target.value;
                      const mood = genreMoods[nextGenreId];
                      updateDraft({
                        genreId: nextGenreId,
                        ...(mood && { mood }),
                      });
                    }}
                    className={`${selectStyles.filter} h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none`}
                  >
                    {!Object.hasOwn(genreLabels, draft.genreId) && (
                      <option value={draft.genreId}>
                        {Object.entries(legacyGenreLabels).find(
                          ([key]) => key === draft.genreId,
                        )?.[1] ?? draft.genreId}
                      </option>
                    )}
                    {Object.entries(genreLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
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
                    className={`${selectStyles.filter} h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none`}
                  >
                    <option value="original">Tự biên soạn (Original)</option>
                    <option value="public_domain">Public Domain</option>
                    <option value="licensed">Được cấp phép (Licensed)</option>
                  </select>
                </div>
              </div>

              <ClassificationFields draft={draft} updateDraft={updateDraft} />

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
                  <span>Tải file .txt cho chương {activeChapter.number}</span>
                  <input
                    type="file"
                    accept=".txt,text/plain"
                    onChange={handleTxtUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {renderChapterSwitcher(true)}

              <div className="space-y-1.5">
                <label
                  htmlFor="draft-chapter-title"
                  className="block text-xs font-semibold text-ink"
                >
                  Tiêu đề chương {activeChapter.number} *
                </label>
                <input
                  id="draft-chapter-title"
                  type="text"
                  value={activeChapter.title}
                  onChange={(e) =>
                    updateActiveChapter({ title: e.target.value })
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
                  value={activeChapter.rawContent}
                  onChange={(e) =>
                    updateActiveChapter({ rawContent: e.target.value })
                  }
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
                    {paragraphs.map((item, index) => (
                      <li
                        key={index}
                        className="rounded-md bg-page px-3.5 py-2.5 text-sm text-ink-secondary"
                      >
                        <span className="mr-2 font-semibold text-sage">
                          #{index + 1}
                        </span>
                        {item}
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

              {renderChapterSwitcher(false)}

              {/* Vùng kéo thả */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropFiles}
                className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line-strong bg-page/60 p-8 text-center"
              >
                <Upload className="h-6 w-6 text-sage" aria-hidden="true" />
                <p className="text-sm font-semibold text-ink">
                  Kéo thả file audio.mp3 và sync.json cho Chương{" "}
                  {activeChapter.number}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <label className="inline-flex min-h-[var(--touch-min)] cursor-pointer items-center gap-2 rounded-pill border border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-sage-soft">
                    <FileAudio
                      className="h-4 w-4 text-lantern"
                      aria-hidden="true"
                    />
                    <span>
                      {activeChapter.audioFileName || "Chọn audio.mp3"}
                    </span>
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
                    <span>
                      {activeChapter.syncFileName || "Chọn sync.json"}
                    </span>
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
                  checked={activeChapter.readOnly}
                  onChange={(event) =>
                    updateActiveChapter({ readOnly: event.target.checked })
                  }
                />
                Xuất bản chương {activeChapter.number} ở dạng chỉ đọc
              </label>

              {(activeChapter.audioKey || activeAudioFile) && (
                <label className="flex min-h-[var(--touch-min)] items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={activeChapter.isSyntheticVoice}
                    onChange={(event) =>
                      updateActiveChapter({
                        isSyntheticVoice: event.target.checked,
                      })
                    }
                  />
                  Giọng đọc tổng hợp
                </label>
              )}

              {activeChapter.sampleSync && (
                <p className="text-xs text-ink-secondary">
                  Sync mẫu dùng để xem trước. Hãy tải sync.json thật để xuất bản
                  kèm audio.
                </p>
              )}
              {activeChapter.audioFileName && !activeAudioFile && (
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

              {renderChapterSwitcher(false)}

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
                    {draft.author} · {activeChapter.title}
                  </p>
                  {(activeAudioFile || activeChapter.audioKey) &&
                    !activeChapter.readOnly && (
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
                      label: `Nội dung (${draft.chapters.length} chương)`,
                    },
                    {
                      ok: checklist.audioMatched,
                      label: checklist.audioMatched
                        ? "Audio & sync.json khớp tất cả chương"
                        : "Có chương chưa có audio (xuất bản chỉ đọc)",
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
