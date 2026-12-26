import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tài khoản",
};

export default function AdminUsersPage() {
  return (
    <section className="max-w-2xl space-y-2 rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
      <h1 className="text-2xl font-bold text-ink">Quản lý tài khoản</h1>
      <p className="text-sm leading-relaxed text-ink-secondary">
        Module này thuộc giai đoạn sau: tìm người dùng, đổi quyền và khóa tài
        khoản. Backend FastAPI sẽ kiểm tra quyền ở mọi API quản trị, kiểm tra
        trạng thái khóa ở mỗi request, chặn quản trị viên cuối cùng tự hạ quyền
        và ghi log thao tác.
      </p>
    </section>
  );
}
