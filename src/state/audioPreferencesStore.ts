import { create } from "zustand";
import { persist } from "zustand/middleware";

export type RecruitSoundMode = "8bit" | "real";

interface AudioPreferencesState {
  defaultSoundMode: RecruitSoundMode;
  preferDedicatedPacks: boolean;
  showVoiceDetails: boolean;
  setDefaultSoundMode(mode: RecruitSoundMode): void;
  setPreferDedicatedPacks(enabled: boolean): void;
  setShowVoiceDetails(enabled: boolean): void;
  resetAudioPreferences(): void;
}

const DEFAULTS = {
  defaultSoundMode: "8bit" as RecruitSoundMode,
  preferDedicatedPacks: true,
  showVoiceDetails: true,
};

export const useAudioPreferencesStore = create<AudioPreferencesState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setDefaultSoundMode: (defaultSoundMode) => set({ defaultSoundMode }),
      setPreferDedicatedPacks: (preferDedicatedPacks) =>
        set({ preferDedicatedPacks }),
      setShowVoiceDetails: (showVoiceDetails) => set({ showVoiceDetails }),
      resetAudioPreferences: () => set(DEFAULTS),
    }),
    {
      name: "insectra.audio-preferences.v1",
      version: 1,
    }
  )
);
