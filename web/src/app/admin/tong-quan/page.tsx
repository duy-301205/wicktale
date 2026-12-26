import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tổng quan",
};

export default function AdminOverviewPage() {
  return (
    <section className="max-w-2xl space-y-2 rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
      <h1 className="text-2xl font-bold text-ink">Tổng quan</h1>
      <p className="text-sm leading-relaxed text-ink-secondary">
        Module này thuộc giai đoạn sau: thống kê số truyện, chương thiếu audio
        và chương có audio cũ hơn văn bản sau khi kết nối Backend FastAPI.
      </p>
    </section>
  );
}
