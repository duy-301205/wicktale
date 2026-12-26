"use client";

import { useEffect } from "react";
import { requestAccount } from "../accountApi";
import { useAuthStore } from "../store/useAuthStore";
import { authConfigured, supabase } from "../supabase";

export function AuthSessionSync() {
  useEffect(() => {
    const update = useAuthStore.setState;
    if (!authConfigured) {
      update({ hasHydrated: true });
      return;
    }

    let pending: AbortController | undefined;
    const { data } = supabase().auth.onAuthStateChange((_event, session) => {
      pending?.abort();
      const token = session?.access_token;
      if (!token) {
        update({ user: null, hasHydrated: true });
        return;
      }

      const controller = new AbortController();
      pending = controller;
      void requestAccount(token, undefined, controller.signal).then(
        (user) => {
          if (!controller.signal.aborted) update({ user, hasHydrated: true });
        },
        () => {
          if (!controller.signal.aborted)
            update({ user: null, hasHydrated: true });
        },
      );
    });

    return () => {
      data.subscription.unsubscribe();
      pending?.abort();
    };
  }, []);

  return null;
}
