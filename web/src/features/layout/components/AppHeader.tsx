"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Lamp, Menu, X } from "lucide-react";
import { UserMenu, useAuthStore } from "@/features/auth";
import { MAIN_NAV_ITEMS, SITE_COPY } from "../constants/navigation";
import { SiteThemeSwitcher } from "./SiteThemeSwitcher";

const AUTH_ROUTES = ["/dang-nhap", "/dang-ky"] as const;

export function AppHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, hasHydrated } = useAuthStore();
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (pathname.startsWith("/admin") || pathname.startsWith("/doc")) {
    return null;
  }

  if (isAuthRoute) {
    return (
      <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[var(--container-max)] items-center justify-between gap-3 rounded-pill border border-line bg-glass px-3.5 shadow-[var(--shadow-soft)] backdrop-blur-md sm:px-5">
          <Link
            href="/"
            className="flex min-h-[var(--touch-min)] shrink-0 items-center gap-2.5 rounded-pill px-1.5 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-lantern-soft/80 text-ink shadow-xs"
            >
              <Lamp className="h-4.5 w-4.5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-lg font-bold tracking-tight text-ink">
                {SITE_COPY.brandName}
              </span>
              <span className="text-[11px] font-medium text-ink-secondary">
                {SITE_COPY.brandTagline}
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <SiteThemeSwitcher />
            <Link
              href="/"
              className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:min-h-[38px]"
            >
              <ArrowLeft className="h-4 w-4 text-sage" aria-hidden="true" />
              <span>Về trang chủ</span>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[var(--container-max)] items-center justify-between gap-3 rounded-pill border border-line bg-glass px-3.5 shadow-[var(--shadow-soft)] backdrop-blur-md sm:px-5">
        {/* Thương hiệu */}
        <Link
          href="/"
          className="flex min-h-[var(--touch-min)] shrink-0 items-center gap-2.5 rounded-pill px-1.5 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-lantern-soft/80 text-ink shadow-xs"
          >
            <Lamp className="h-4.5 w-4.5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-lg font-bold tracking-tight text-ink">
              {SITE_COPY.brandName}
            </span>
            <span className="text-[11px] font-medium text-ink-secondary">
              {SITE_COPY.brandTagline}
            </span>
          </span>
        </Link>

        {/* Điều hướng chính (Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1 md:flex"
        >
          {MAIN_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-[38px] items-center rounded-pill px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
                  isActive
                    ? "font-semibold text-ink after:absolute after:right-3.5 after:bottom-1 after:left-3.5 after:h-0.5 after:rounded-pill after:bg-ink"
                    : "font-medium text-ink-secondary hover:bg-subtle/70 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Tiện ích & Tài khoản */}
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-line md:block"
          />
          <SiteThemeSwitcher />

          {hasHydrated && user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link
                href="/dang-nhap"
                className="hidden min-h-[38px] items-center rounded-pill border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:inline-flex"
              >
                {SITE_COPY.loginLabel}
              </Link>

              <Link
                href="/dang-ky"
                className="hidden min-h-[38px] items-center rounded-pill border border-line-strong/30 bg-lantern px-4 text-sm font-bold text-on-accent shadow-xs transition-colors hover:bg-lantern-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:inline-flex"
              >
                {SITE_COPY.registerLabel}
              </Link>
            </>
          )}

          {/* Nút mở menu trên mobile */}
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen
                ? SITE_COPY.closeMenuLabel
                : SITE_COPY.openMenuLabel
            }
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-11 w-11 items-center justify-center rounded-pill border border-line bg-surface text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu xổ xuống trên Mobile */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-2 max-w-[var(--container-max)] rounded-lg border border-line bg-surface px-4 py-3 shadow-[var(--shadow-float)] md:hidden">
          <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
            {MAIN_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-[var(--touch-min)] items-center rounded-md px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-sage-soft font-semibold text-ink"
                      : "text-ink-secondary hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {(!hasHydrated || !user) && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
              <Link
                href="/dang-nhap"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[var(--touch-min)] items-center justify-center rounded-pill border border-line bg-page text-sm font-semibold text-ink"
              >
                {SITE_COPY.loginLabel}
              </Link>
              <Link
                href="/dang-ky"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[var(--touch-min)] items-center justify-center rounded-pill bg-lantern text-sm font-bold text-on-accent"
              >
                {SITE_COPY.registerLabel}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
