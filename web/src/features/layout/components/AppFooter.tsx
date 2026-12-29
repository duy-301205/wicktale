"use client";

import { usePathname } from "next/navigation";
import { SITE_COPY } from "../constants/navigation";

const AUTH_ROUTES = ["/dang-nhap", "/dang-ky"] as const;

export function AppFooter() {
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (
    isAuthRoute ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/doc")
  ) {
    return null;
  }

  return (
    <footer className="mt-auto border-t border-line bg-surface/60">
      <div className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-1.5 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>{SITE_COPY.footerNotice}</p>
        <p>{SITE_COPY.syntheticVoiceNotice}</p>
      </div>
    </footer>
  );
}
