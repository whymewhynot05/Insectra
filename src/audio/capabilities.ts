export interface AudioEnvironmentCapabilities {
  isWindowsDesktop: boolean;
  supportsWindowsMidi: boolean;
  supportsSoundFont: boolean;
  supportsOfflineRender: boolean;
}

export interface DesktopMidiBridgeMarker {
  readonly kind: "insectra-desktop-midi-bridge";
  readonly version: 1;
}

interface AudioCapabilityScope {
  AudioContext?: typeof AudioContext;
  insectraDesktopMidi?: DesktopMidiBridgeMarker;
}

declare global {
  interface Window {
    insectraDesktopMidi?: DesktopMidiBridgeMarker;
  }
}

export function detectAudioEnvironment(
  scope: AudioCapabilityScope | undefined =
    typeof window === "undefined"
      ? undefined
      : {
          AudioContext: window.AudioContext,
          insectraDesktopMidi: window.insectraDesktopMidi,
        }
): AudioEnvironmentCapabilities {
  const desktopBridge = scope?.insectraDesktopMidi;
  return {
    isWindowsDesktop: desktopBridge?.kind === "insectra-desktop-midi-bridge",
    supportsWindowsMidi: desktopBridge?.kind === "insectra-desktop-midi-bridge",
    supportsSoundFont: Boolean(scope?.AudioContext),
    supportsOfflineRender: typeof OfflineAudioContext !== "undefined",
  };
}
