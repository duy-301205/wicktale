"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  BookMarked,
  BookOpen,
  FilePlus2,
  Lamp,
  MessageSquare,
  Music,
  Users,
} from "lucide-react";
import { SiteThemeSwitcher, WicktaleLoader } from "@/features/layout";
import { useAuthStore } from "@/features/auth";

interface AdminShellProps {
  readonly children: ReactNode;
}

const PRIMARY_MENU = [
  { label: "Kho truyện", href: "/admin", icon: BookOpen },
  { label: "Soạn và xuất bản", href: "/admin/soan-truyen", icon: FilePlus2 },
  { label: "Review sách", href: "/admin/review-sach", icon: BookMarked },
  { label: "Bình luận", href: "/admin/binh-luan", icon: MessageSquare },
] as const;

const MANAGEMENT_MENU = [
  { label: "Tổng quan", href: "/admin/tong-quan", icon: BarChart3 },
  { label: "Tài khoản", href: "/admin/tai-khoan", icon: Users },
  { label: "Âm thanh & mood", href: "/admin/am-thanh-mood", icon: Music },
] as const;

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const { user, hasHydrated } = useAuthStore();
  if (!hasHydrated)
    return <WicktaleLoader label="Đang kiểm tra quyền quản trị…" />;
  if (user?.role !== "admin") {
    return (
      <main className="mx-auto max-w-md space-y-4 p-6">
        <h1 className="text-xl font-bold text-ink">Khu quản trị Wicktale</h1>
        <p className="text-ink-secondary">
          {user
            ? "Tài khoản này chưa có quyền quản trị."
            : "Đăng nhập bằng tài khoản quản trị để tiếp tục."}
        </p>
        <Link
          className="inline-flex min-h-[var(--touch-min)] items-center text-sage underline"
          href={user ? "/" : "/dang-nhap?next=%2Fadmin"}
        >
          {user ? "Về trang đọc" : "Đăng nhập"}
        </Link>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-page text-ink lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      {/* Menu bên trái */}
      <aside
        aria-label="Menu quản trị"
        className="flex flex-col justify-between border-b border-line bg-surface p-4 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0 lg:p-5"
      >
        <div className="space-y-6">
          {/* Thương hiệu */}
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/admin"
              className="flex min-h-[var(--touch-min)] items-center gap-2.5 rounded-pill px-1"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-lantern-soft/80 text-ink"
              >
                <Lamp className="h-4 w-4" />
              </span>
              <span className="leading-tight">
                <span className="block text-base font-bold text-ink">
                  Wicktale
                </span>
                <span className="block text-xs text-ink-secondary">
                  Khu quản trị
                </span>
              </span>
            </Link>
          </div>

          {/* Nhóm chính */}
          <nav aria-label="Điều hướng chính quản trị" className="space-y-1">
            {PRIMARY_MENU.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[var(--touch-min)] items-center gap-3 rounded-md px-3.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-sage-soft text-ink"
                      : "text-ink-secondary hover:bg-page hover:text-ink"
                  }`}
                >
                  <Icon
                    className="h-4 w-4 shrink-0 text-sage"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="space-y-1.5 border-t border-line pt-4">
            <p className="px-3.5 text-xs font-semibold text-ink-muted">
              Vận hành
            </p>
            <nav aria-label="Điều hướng vận hành" className="space-y-1">
              {MANAGEMENT_MENU.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[var(--touch-min)] items-center gap-3 rounded-md px-3.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-sage-soft font-semibold text-ink"
                        : "text-ink-muted hover:bg-page hover:text-ink"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Chân sidebar */}
        <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4">
          <Link
            href="/"
            className="inline-flex min-h-[var(--touch-min)] items-center gap-2 whitespace-nowrap rounded-pill border border-line bg-page px-3.5 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            <span>Về trang đọc</span>
          </Link>
          <SiteThemeSwitcher placement="top" compact />
        </div>
      </aside>

      {/* Vùng nội dung quản trị */}
      <div className="min-w-0 p-5 sm:p-8 lg:p-10">{children}</div>
    </div>
  );
}
