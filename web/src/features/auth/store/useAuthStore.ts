import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AuthUser {
  readonly name: string;
  readonly email: string;
}

interface AuthState {
  readonly user: AuthUser | null;
  readonly hasHydrated: boolean;
  readonly login: (payload: { email: string; name?: string }) => void;
  readonly logout: () => void;
  readonly setHasHydrated: (value: boolean) => void;
}

function deriveNameFromEmail(email: string): string {
  const rawPrefix = email.split("@")[0]?.trim() || "Bạn đọc";
  const cleaned = rawPrefix.replace(/[._-]+/g, " ").trim();
  if (!cleaned) {
    return "Bạn đọc";
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hasHydrated: false,
      login: ({ email, name }) => {
        const trimmedEmail = email.trim() || "docgia@wicktale.vn";
        const displayName = name?.trim() || deriveNameFromEmail(trimmedEmail);
        set({
          user: {
            name: displayName,
            email: trimmedEmail,
          },
        });
      },
      logout: () => set({ user: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "wicktale-mock-auth",
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
