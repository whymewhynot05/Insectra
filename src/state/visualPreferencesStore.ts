import { create } from "zustand";
import { persist } from "zustand/middleware";

interface VisualPreferencesState {
  abstractCreatureMode: boolean;
  stageBackdrop: "grid" | "minimal";
  backdropGridDensity: number;
  backdropBrightness: number;
  setAbstractCreatureMode(enabled: boolean): void;
  setStageBackdrop(backdrop: "grid" | "minimal"): void;
  setBackdropGridDensity(value: number): void;
  setBackdropBrightness(value: number): void;
}

export const useVisualPreferencesStore = create<VisualPreferencesState>()(
  persist(
    (set) => ({
      abstractCreatureMode: false,
      stageBackdrop: "grid",
      backdropGridDensity: 56,
      backdropBrightness: 48,
      setAbstractCreatureMode: (abstractCreatureMode) =>
        set({ abstractCreatureMode }),
      setStageBackdrop: (stageBackdrop) => set({ stageBackdrop }),
      setBackdropGridDensity: (backdropGridDensity) =>
        set({ backdropGridDensity: Math.max(24, Math.min(88, Math.round(backdropGridDensity))) }),
      setBackdropBrightness: (backdropBrightness) =>
        set({ backdropBrightness: Math.max(20, Math.min(88, Math.round(backdropBrightness))) }),
    }),
    {
      name: "insectra.visual-preferences.v1",
      version: 1,
    }
  )
);
