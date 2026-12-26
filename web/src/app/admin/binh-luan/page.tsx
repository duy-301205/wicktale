import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bình luận",
};

export default function AdminCommentsPage() {
  return (
    <section className="max-w-2xl space-y-2 rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
      <h1 className="text-2xl font-bold text-ink">Quản lý bình luận</h1>
      <p className="text-sm leading-relaxed text-ink-secondary">
        Module này thuộc giai đoạn sau: xem bình luận mới nhất, ẩn hoặc xóa bình
        luận vi phạm khi kết nối Backend.
      </p>
    </section>
  );
}
