"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Mail, User } from "lucide-react";
import { useAuthStore } from "@/features/auth";
import { WicktaleLoader } from "@/features/layout";

export default function ProfilePage() {
  const router = useRouter();
  const { user, hasHydrated, logout } = useAuthStore();

  if (!hasHydrated) {
    return (
      <section className="mx-auto max-w-xl rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <WicktaleLoader label="Đang tải thông tin hồ sơ..." variant="inline" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-lg border border-line bg-surface p-6 text-center shadow-[var(--shadow-soft)] sm:p-8">
        <h1 className="text-xl font-bold text-ink">Bạn chưa đăng nhập</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Đăng nhập để xem thông tin hồ sơ và đồng bộ tiến độ đọc truyện.
        </p>
        <Link
          href="/dang-nhap"
          className="mt-5 inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-6 text-sm font-bold text-on-accent"
        >
          Đến trang đăng nhập
        </Link>
      </section>
    );
  }

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <section className="mx-auto max-w-xl rounded-lg border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
      <div className="flex items-center gap-4 border-b border-line pb-5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line bg-gradient-to-br from-sage-soft to-lantern-soft text-lg font-bold text-ink">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight text-ink">
            {user.name}
          </h1>
          <p className="text-xs font-medium text-sage">
            Thành viên Wicktale (Mock FE)
          </p>
        </div>
      </div>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between rounded-md border border-line bg-page px-4 py-3">
          <dt className="flex items-center gap-2 text-ink-secondary">
            <User className="h-4 w-4 text-sage" aria-hidden="true" />
            <span>Tên hiển thị</span>
          </dt>
          <dd className="font-semibold text-ink">{user.name}</dd>
        </div>

        <div className="flex items-center justify-between rounded-md border border-line bg-page px-4 py-3">
          <dt className="flex items-center gap-2 text-ink-secondary">
            <Mail className="h-4 w-4 text-sage" aria-hidden="true" />
            <span>Email</span>
          </dt>
          <dd className="font-semibold text-ink">{user.email}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-pill border border-line bg-page px-5 text-sm font-semibold text-ink transition-colors hover:bg-sage-soft"
        >
          Về Dashboard
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-5 text-sm font-bold text-on-accent"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </section>
  );
}
