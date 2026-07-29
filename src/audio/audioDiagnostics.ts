export const AUDIO_DIAGNOSTIC_PREFIX = "[INSECTRA-AUDIO]";
/** Enable with localStorage.setItem("insectra.audio-diagnostics", "1"). */
export const AUDIO_DIAGNOSTIC_STORAGE_KEY = "insectra.audio-diagnostics";

function diagnosticsEnabled(): boolean {
  const globalFlag = (
    globalThis as typeof globalThis & {
      __INSECTRA_AUDIO_DIAGNOSTICS__?: boolean;
    }
  ).__INSECTRA_AUDIO_DIAGNOSTICS__;
  if (globalFlag) return true;
  try {
    return globalThis.localStorage?.getItem(AUDIO_DIAGNOSTIC_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function recordDiagnostic(event: string, details: object): void {
  const root = globalThis as typeof globalThis & {
    __INSECTRA_AUDIO_DIAGNOSTIC_EVENTS__?: {
      event: string;
      atMs: number;
      details: object;
    }[];
  };
  const events = root.__INSECTRA_AUDIO_DIAGNOSTIC_EVENTS__ ?? [];
  events.push({ event, atMs: performance.now(), details });
  root.__INSECTRA_AUDIO_DIAGNOSTIC_EVENTS__ = events.slice(-200);
}

export function audioDiagnostic(
  event: string,
  details: object
): void {
  if (!diagnosticsEnabled()) return;
  recordDiagnostic(event, details);
  console.debug(`${AUDIO_DIAGNOSTIC_PREFIX} ${event}`, details);
}

export function audioFallbackWarning(
  details: object
): void {
  if (diagnosticsEnabled()) recordDiagnostic("fallback", details);
  console.warn(`${AUDIO_DIAGNOSTIC_PREFIX} fallback`, details);
}
