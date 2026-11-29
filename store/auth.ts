"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { logout as endSession } from "@/lib/api";

type AuthState = {
  user: string | null;
  email: string | null;
  photo?: string;
  ready: boolean;
  setUser: (name: string | null, email?: string | null) => void;
  setReady: (ready: boolean) => void;
  logout: () => void;
  rename: (name: string) => void;
  setPhoto: (photo?: string) => void;
};

export const useAuth = create<AuthState>()(persist((set) => ({
  user: null,
  email: null,
  photo: undefined,
  ready: false,
  setUser: (name, email = null) => set({ user: name, email }),
  setReady: (ready) => set({ ready }),
  logout: () => {
    void endSession().catch(() => undefined).finally(() => set({ user: null, email: null }));
  },
  rename: (name) => set({ user: name }),
  setPhoto: (photo) => set({ photo }),
}), {
  name: "sonora-auth",
  partialize: ({ photo }) => ({ photo }),
  merge: (persisted, current) => ({ ...current, photo: (persisted as Partial<AuthState>)?.photo }),
}));
