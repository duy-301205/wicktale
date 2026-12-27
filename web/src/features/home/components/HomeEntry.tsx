"use client";

import { useAuthStore } from "@/features/auth";
import type { MockStory } from "@/features/stories";
import { DashboardView } from "./DashboardView";
import { LandingPageView } from "./LandingPageView";

export function HomeEntry({
  featured,
}: {
  featured: readonly MockStory[] | null;
}) {
  const { user, hasHydrated } = useAuthStore();

  if (hasHydrated && user) {
    return (
      <DashboardView
        key={user.id}
        user={user}
        featured={featured?.slice(0, 3) ?? null}
      />
    );
  }

  return <LandingPageView featured={featured} />;
}
