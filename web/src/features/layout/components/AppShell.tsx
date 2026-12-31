"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AmbientAudioSync } from "@/features/ambient";
import { GlobalAudioShell } from "@/features/player";
import { AppFooter } from "./AppFooter";
import { AppHeader } from "./AppHeader";
import { BotanicalCornerDecor } from "./BotanicalCornerDecor";

interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const isReaderRoute = pathname.startsWith("/doc");

  return (
    <>
      {isAdminRoute ? (
        children
      ) : (
        <div className="relative flex min-h-screen flex-col overflow-x-clip">
          {!isReaderRoute && <BotanicalCornerDecor />}
          <AppHeader />
          <main
            className={`relative z-10 mx-auto w-full flex-1 ${
              isReaderRoute
                ? "max-w-[82rem] px-3 py-3 sm:px-6 sm:py-4"
                : "max-w-[var(--container-max)] px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
            }`}
          >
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
