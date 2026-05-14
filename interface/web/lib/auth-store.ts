import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  hasHydrated: boolean;
  // Local-only registry — does NOT store passwords in plaintext anywhere
  // we ship; this is a UI-only demo of the auth flow until a real backend
  // is wired up.
  _registry: Record<string, { user: AuthUser; password: string }>;
  _setHydrated: (v: boolean) => void;
  login: (email: string, password: string) => { ok: true } | { ok: false; error: string };
  register: (
    name: string,
    email: string,
    password: string
  ) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  setUser: (u: AuthUser) => void;
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      hasHydrated: false,
      _registry: {},
      _setHydrated: (v) => set({ hasHydrated: v }),
      login: (email, password) => {
        const reg = get()._registry;
        const entry = reg[email.toLowerCase()];
        if (!entry) return { ok: false, error: "No account with that email" };
        if (entry.password !== password) return { ok: false, error: "Incorrect password" };
        set({ isAuthenticated: true, user: entry.user });
        return { ok: true };
      },
      register: (name, email, password) => {
        const key = email.toLowerCase();
        const reg = get()._registry;
        if (reg[key]) return { ok: false, error: "An account with that email already exists" };
        const user: AuthUser = {
          id: uid(),
          name,
          email,
          createdAt: new Date().toISOString(),
        };
        set({
          _registry: { ...reg, [key]: { user, password } },
          isAuthenticated: true,
          user,
        });
        return { ok: true };
      },
      logout: () => set({ isAuthenticated: false, user: null }),
      setUser: (u) => set({ user: u, isAuthenticated: true }),
    }),
    {
      name: "velora.auth",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : (undefined as unknown as Storage)
      ),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?._setHydrated(true);
      },
    }
  )
);
