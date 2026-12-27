"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AmbientAudioSync } from "@/features/ambient";
import { GlobalAudioShell } from "@/features/player";
import { AppFooter } from "./AppFooter";
import { AppHeader } from "./AppHeader";

interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <>
      {isAdminRoute ? (
        children
      ) : (
        <div className="relative flex min-h-screen flex-col overflow-x-clip">
          <AppHeader />
          <main className="relative z-10 mx-auto w-full max-w-[var(--container-max)] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            {children}
          </main>
          <AppFooter />
        </div>
      )}
      <GlobalAudioShell />
      <AmbientAudioSync />
    </>
  );
}
