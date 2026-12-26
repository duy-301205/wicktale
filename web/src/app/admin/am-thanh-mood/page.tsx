import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Âm thanh và mood",
};

export default function AdminAmbientMoodPage() {
  return (
    <section className="max-w-2xl space-y-2 rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
      <h1 className="text-2xl font-bold text-ink">Âm thanh nền và mood</h1>
      <p className="text-sm leading-relaxed text-ink-secondary">
        Module này thuộc giai đoạn sau: tải file âm thanh nền, ghi nguồn và
        giấy phép sử dụng cho từng file.
      </p>
    </section>
  );
}
