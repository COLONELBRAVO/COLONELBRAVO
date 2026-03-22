import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ReadingSettings } from "../types/book";

interface SettingsStore {
  settings: ReadingSettings;
  updateSettings: (updates: Partial<ReadingSettings>) => void;
  resetSettings: () => void;
}

const defaults: ReadingSettings = {
  fontSize: 18,
  fontFamily: "Georgia, serif",
  lineHeight: 1.8,
  theme: "light",
  marginSize: "medium",
  pageTransition: "slide",
  brightness: 100,
  textAlign: "justify",
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: { ...defaults },
      updateSettings: (updates) =>
        set((s) => ({ settings: { ...s.settings, ...updates } })),
      resetSettings: () => set({ settings: { ...defaults } }),
    }),
    {
      name: "pageturn-settings",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export const themeColors = {
  light: { bg: "#ffffff", text: "#1a1a1a", accent: "#0066cc", surface: "#f5f5f5" },
  dark: { bg: "#1a1a2e", text: "#e0e0e0", accent: "#4da6ff", surface: "#16213e" },
  sepia: { bg: "#f4ecd8", text: "#5b4636", accent: "#8b6914", surface: "#ebe0c8" },
  night: { bg: "#0d0d0d", text: "#999999", accent: "#666666", surface: "#1a1a1a" },
};
