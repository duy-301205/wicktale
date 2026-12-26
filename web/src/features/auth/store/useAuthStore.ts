import { create } from "zustand";
import { requestAccount, type AuthUser } from "../accountApi";
import { authCopy } from "../authCopy";
import { supabase } from "../supabase";

export type { AuthUser } from "../accountApi";

interface AuthState {
  readonly user: AuthUser | null;
  readonly hasHydrated: boolean;
  readonly updateProfile: (profile: {
    name: string;
    bio?: string;
  }) => Promise<void>;
  readonly logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  hasHydrated: false,
  updateProfile: async (profile) => {
    const { data, error } = await supabase().auth.getSession();
    if (error || !data.session) throw new Error(authCopy.profileFailed);
    const updated = await requestAccount(data.session.access_token, profile);
    if (get().user?.id === updated.id) set({ user: updated });
  },
  logout: async () => {
    const { error } = await supabase().auth.signOut({ scope: "local" });
    if (error) throw new Error(authCopy.logoutFailed);
    set({ user: null });
  },
}));
