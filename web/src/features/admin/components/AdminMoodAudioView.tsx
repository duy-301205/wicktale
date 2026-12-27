"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import selectStyles from "@/styles/selectPicker.module.css";
import { adminRequest, object, text } from "../utils/adminApi";
import { sha256Hex, upload } from "../utils/publishStory";

const path = "/v1/admin/mood-audio";
const moods = {
  folk: "Dân gian",
  noir: "Trinh thám",
  horror: "Kinh dị",
  classic: "Cổ điển",
  drama: "Tâm lý",
};
type Mood = keyof typeof moods;
const control =
  "min-h-[var(--touch-min)] rounded-md border border-line bg-page px-3";
function parseEntry(value: unknown) {
  const row = object(value);
  return {
    mood: text(row.mood),
    title: text(row.title),
    source: text(row.source),
    license: text(row.license_note),
  };
}

export function AdminMoodAudioView() {
  const [entries, setEntries] = useState<ReturnType<typeof parseEntry>[]>([]);
  const [mood, setMood] = useState<Mood>("folk");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ mood: string; url: string } | null>(
    null,
  );
  const audio = useRef<HTMLAudioElement>(null);
  const active = entries.find((entry) => entry.mood === mood);

  useEffect(() => {
    const request = new AbortController();
    adminRequest(path, "GET", undefined, request.signal)
      .then((data) => {
        if (!Array.isArray(data))
          throw new Error("Dữ liệu âm thanh không hợp lệ.");
        setEntries(data.map(parseEntry));
      })
      .catch(() => {
        if (!request.signal.aborted)
          setError("Không tải được danh sách âm thanh.");
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    return () => request.abort();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const file = fields.get("audio");
    if (
      !(file instanceof File) ||
      !file.name.toLowerCase().endsWith(".mp3") ||
      !file.size ||
      file.size > 25 * 1024 * 1024
    ) {
      setError("Chọn tệp MP3 dung lượng tối đa 25 MB.");
      return;
    }
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const sha256 = await sha256Hex(file);
      await upload(`${path}/${mood}/upload`, file, undefined, sha256);
      const entry = parseEntry(
        await adminRequest(`${path}/${mood}`, "PUT", {
          sha256,
          title: fields.get("title"),
          source: fields.get("source"),
          license_note: fields.get("license"),
        }),
      );
      setEntries((rows) => [...rows.filter((row) => row.mood !== mood), entry]);
      setPreview(null);
      form.reset();
      setNotice("Đã lưu âm thanh và giấy phép.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không lưu được âm thanh.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function loadPreview(key: string) {
    setPreview(null);
    setError("");
    setBusy(true);
    try {
      const url = new URL(
        text(object(await adminRequest(`${path}/${key}/preview`)).url),
      );
      if (
        url.protocol !== "https:" ||
        !url.hostname.endsWith(".r2.cloudflarestorage.com")
      )
        throw new Error("Liên kết âm thanh không hợp lệ.");
      setPreview({ mood: key, url: url.href });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không tải được âm thanh.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Âm thanh nền và mood</h1>
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      <form
        onSubmit={save}
        className="space-y-3 rounded-lg border border-line bg-surface p-5"
      >
        <label className="grid gap-1">
          Mood
          <select
            className={`${selectStyles.filter} ${control}`}
            value={mood}
            disabled={busy}
            onChange={(event) => {
              const key = event.target.value;
              if (Object.hasOwn(moods, key)) setMood(key as Mood);
            }}
          >
            {Object.entries(moods).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-3" key={mood}>
          <label className="grid gap-1">
            Tên âm thanh
            <input
              className={control}
              name="title"
              defaultValue={active?.title}
              required
              maxLength={160}
            />
          </label>
          <label className="grid gap-1">
            Nguồn
            <input
              className={control}
              name="source"
              defaultValue={active?.source}
              required
              maxLength={500}
            />
          </label>
          <label className="grid gap-1">
            Giấy phép
            <input
              className={control}
              name="license"
              defaultValue={active?.license}
              required
              maxLength={500}
            />
          </label>
          <label className="grid gap-1">
            <span>
              Tệp MP3{" "}
              <span className="text-sm text-ink-secondary">(tối đa 25 MB)</span>
            </span>
            <input
              className="w-full min-w-0 cursor-pointer rounded-md border border-line bg-page text-sm text-ink-secondary file:me-3 file:min-h-[var(--touch-min)] file:cursor-pointer file:border-0 file:border-e file:border-line file:bg-sage-soft file:px-4 file:font-semibold file:text-ink hover:file:bg-lantern-soft disabled:cursor-not-allowed disabled:opacity-50"
              name="audio"
              type="file"
              accept=".mp3,audio/mpeg"
              disabled={busy}
              required
            />
          </label>
        </div>
        <button
          className="min-h-[var(--touch-min)] cursor-pointer rounded-md border border-line bg-lantern-soft px-4 font-semibold text-ink hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={busy || loading}
        >
          {busy ? "Đang xử lý…" : "Tải lên và lưu"}
        </button>
      </form>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {entries.map((entry) => (
          <li key={entry.mood} className="space-y-2 p-4">
            <p className="font-semibold">
              {moods[entry.mood as Mood]} · {entry.title}
            </p>
            <p className="break-words text-sm text-ink-secondary">
              {entry.source} · {entry.license}
            </p>
            <button
              className={control}
              type="button"
              disabled={busy}
              onClick={() => void loadPreview(entry.mood)}
            >
              Tải bản nghe thử
            </button>
            {preview?.mood === entry.mood && (
              <audio
                ref={audio}
                className="max-w-full"
                controls
                src={preview.url}
                onError={() => setError("Không phát được bản nghe thử.")}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
