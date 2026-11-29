"use client";
import { create } from "zustand";
import { adminLogout } from "@/lib/api";
import type { RoleId } from "@/lib/admin/types";

export type AdminSession = { id: string; name: string; email: string; role: RoleId; realRole: RoleId };

type AdminAuthState = {
  session: AdminSession | null;
  setSession: (session: AdminSession | null) => void;
  logout: () => Promise<void>;
};

export const useAdminAuth = create<AdminAuthState>()((set) => ({
  session: null,
  setSession: (session) => set({ session }),
  logout: async () => {
    if (typeof window !== "undefined") window.sessionStorage.removeItem("scooobi-admin-tab");
    set({ session: null });
    try { await adminLogout(); } catch { /* Local state is cleared even if the backend is unavailable. */ }
  },
}));
