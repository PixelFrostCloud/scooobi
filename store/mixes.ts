"use client";
import { create } from "zustand";
import { getListenerMixes, ListenerMix, refreshListenerMixes } from "@/lib/api";

type MixesState = {
  mixes: ListenerMix[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  setMixes: (mixes: ListenerMix[]) => void;
  load: (refresh?: boolean) => Promise<void>;
};

export const useMixes = create<MixesState>((set, get) => ({
  mixes: [],
  loading: false,
  refreshing: false,
  error: null,
  setMixes: (mixes) => set({ mixes, error: null }),
  load: async (refresh = false) => {
    if (refresh ? get().refreshing : get().loading) return;
    set(refresh ? { refreshing: true, error: null } : { loading: true, error: null });
    try {
      const { mixes } = refresh ? await refreshListenerMixes() : await getListenerMixes();
      set({ mixes, error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not load your mixes." });
    } finally {
      set({ loading: false, refreshing: false });
    }
  },
}));
