"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Lamp, Menu, Search, X } from "lucide-react";
import { UserMenu, useAuthStore } from "@/features/auth";
import { MAIN_NAV_ITEMS, SITE_COPY } from "../constants/navigation";
import { SiteThemeSwitcher } from "./SiteThemeSwitcher";

const AUTH_ROUTES = ["/dang-nhap", "/dang-ky"] as const;

export function AppHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, hasHydrated } = useAuthStore();
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (isAuthRoute) {
    return (
      <header className="sticky top-0 z-40 border-b border-line bg-glass backdrop-blur-md">
        <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[var(--container-max)] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-h-[var(--touch-min)] shrink-0 items-center gap-2.5 rounded-pill px-1.5 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
          >
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-lantern-soft/80 text-ink shadow-xs"
            >
              <Lamp className="h-5 w-5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-bold tracking-tight text-ink">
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
              className="inline-flex min-h-[var(--touch-min)] items-center gap-2 rounded-pill border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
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
    <header className="sticky top-0 z-40 border-b border-line bg-glass backdrop-blur-md">
      <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[var(--container-max)] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Thương hiệu */}
        <Link
          href="/"
          className="flex min-h-[var(--touch-min)] shrink-0 items-center gap-2.5 rounded-pill px-1.5 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-lantern-soft/80 text-ink shadow-xs"
          >
            <Lamp className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-ink">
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
                className={`flex min-h-[var(--touch-min)] items-center rounded-pill px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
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

        {/* Tìm kiếm & Tài khoản */}
        <div className="flex items-center gap-2">
          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="relative hidden xl:block"
          >
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              aria-label={SITE_COPY.searchAriaLabel}
              placeholder={SITE_COPY.searchPlaceholder}
              className="h-11 w-56 rounded-pill border border-line bg-surface-elevated pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted transition-colors focus:border-line-strong focus:outline-none"
            />
          </form>

          <SiteThemeSwitcher />

          {hasHydrated && user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link
                href="/dang-nhap"
                className="hidden min-h-[var(--touch-min)] items-center rounded-pill border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:inline-flex"
              >
                {SITE_COPY.loginLabel}
              </Link>

              <Link
                href="/dang-ky"
                className="hidden min-h-[var(--touch-min)] items-center rounded-pill bg-lantern px-4 text-sm font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern sm:inline-flex"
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
        <div className="border-t border-line bg-surface px-4 py-3 md:hidden">
          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="relative mb-3"
          >
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              aria-label={SITE_COPY.searchAriaLabel}
              placeholder={SITE_COPY.searchPlaceholder}
              className="h-11 w-full rounded-pill border border-line bg-surface-elevated pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
            />
          </form>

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
