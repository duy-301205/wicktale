"use client";

import { useAuthStore } from "@/features/auth";
import { DashboardView } from "./DashboardView";
import { LandingPageView } from "./LandingPageView";

export function HomeEntry() {
  const { user, hasHydrated } = useAuthStore();

  if (hasHydrated && user) {
    return <DashboardView user={user} />;
  }

  return <LandingPageView />;
}
