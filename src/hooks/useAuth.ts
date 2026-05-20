/**
 * useAuth — the single auth source of truth for the app.
 *
 * Wraps Supabase's session listener and exposes:
 *   • session     — the live Supabase Session (or null when signed out)
 *   • profile     — the joined `profiles` row, including role + institution
 *   • status      — 'loading' | 'authed' | 'unauthed' (drives router gates)
 *   • signInWithMagicLink(email)
 *   • signOut()
 *
 * The hook is implemented as a Zustand store under the hood so that
 * every component subscribes to the same instance and re-renders
 * narrowly on the slices it cares about.
 */

import { useEffect } from "react";
import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types/database";

export type AuthStatus = "loading" | "authed" | "unauthed";

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  status: AuthStatus;
  signInWithMagicLink: (email: string) => Promise<{ ok: boolean; error?: string }>;
  verifyOtp: (email: string, token: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  reloadProfile: () => Promise<void>;
  _setSession: (s: Session | null) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  status: "loading",

  signInWithMagicLink: async (email) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },

  verifyOtp: async (email, token) => {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    });
    if (error) return { ok: false, error: error.message };
    if (data.session) await get()._setSession(data.session);
    return { ok: true };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, profile: null, status: "unauthed" });
  },

  reloadProfile: async () => {
    const u = get().user;
    if (!u) return;
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", u.id)
      .single();
    if (error) {
      console.warn("[auth] failed to load profile", error);
      return;
    }
    set({ profile: data as Profile });
  },

  _setSession: async (s) => {
    if (!s) {
      set({ session: null, user: null, profile: null, status: "unauthed" });
      return;
    }
    set({ session: s, user: s.user, status: "authed" });
    await get().reloadProfile();
  },
}));

/**
 * Mount-once initializer. Call from the root layout's effect.
 * Sets up the Supabase auth listener and bootstraps the cached
 * session.
 */
export function useAuthBootstrap() {
  const setSession = useAuthStore((s) => s._setSession);
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      void setSession(data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      void setSession(session);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [setSession]);
}
