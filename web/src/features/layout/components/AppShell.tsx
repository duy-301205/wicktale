"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AmbientAudioSync } from "@/features/ambient";
import { GlobalAudioShell } from "@/features/player";
import { AppFooter } from "./AppFooter";
import { AppHeader } from "./AppHeader";
import { GhibliCanopyDecor } from "./GhibliCanopyDecor";

interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <>
        {children}
        <AmbientAudioSync />
      </>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <AppHeader />
      <GhibliCanopyDecor />
      <main className="relative z-10 mx-auto w-full max-w-[var(--container-max)] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <AppFooter />
      <GlobalAudioShell />
      <AmbientAudioSync />
    </div>
  );
}
