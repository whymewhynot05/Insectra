import type { PerformanceEvent } from "@/engine/types";
import type { AudioEnvironmentCapabilities } from "./capabilities";
import type {
  AudioBackend,
  AudioBackendId,
  AudioTransportSnapshot,
  AudioVoicePreparation,
} from "./AudioBackend";
import { resolveVoice, VOICE_BY_ID } from "@/content/voices/registry";
import type { ResolvedVoice } from "@/content/voices/types";
import {
  audioDiagnostic,
  audioFallbackWarning,
} from "./audioDiagnostics";

export interface AudioVoiceStatus {
  creatureId: string;
  creatureDefinitionId?: string;
  requestedVoiceId?: string;
  resolvedVoiceId?: string;
  backend?: AudioBackendId;
  state: "preparing" | "ready" | "fallback";
  fallbackReason?: string;
}

export class AudioBackendRouter {
  private active: AudioBackend;
  private readonly creatureBackends = new Map<string, AudioBackend>();
  private readonly initializedBackends = new Set<AudioBackend>();
  private readonly initializationPromises = new Map<AudioBackend, Promise<void>>();
  private readonly preparationGenerations = new Map<string, number>();
  private readonly preparationTails = new Map<string, Promise<void>>();
  private readonly voiceStatuses = new Map<string, AudioVoiceStatus>();
  private readonly backends: ReadonlyMap<AudioBackendId, AudioBackend>;

  constructor(
    backends: ReadonlyMap<AudioBackendId, AudioBackend>,
    initialBackend: AudioBackendId = "tone"
  ) {
    this.backends = backends;
    const backend = backends.get(initialBackend);
    if (!backend) throw new Error(`Audio backend not registered: ${initialBackend}`);
    this.active = backend;
  }

  get activeBackend(): AudioBackend {
    return this.active;
  }

  resolveVoice(
    requestedVoiceId: string,
    capabilities: AudioEnvironmentCapabilities
  ): ResolvedVoice {
    return resolveVoice(requestedVoiceId, capabilities);
  }

  async initialize(): Promise<void> {
    await this.ensureInitialized(this.active);
  }

  prepareVoice(preparation: AudioVoicePreparation): Promise<void> {
    const creatureId = preparation.creatureId;
    const generation = (this.preparationGenerations.get(creatureId) ?? 0) + 1;
    this.preparationGenerations.set(creatureId, generation);
    this.voiceStatuses.set(creatureId, {
      creatureId,
      creatureDefinitionId: preparation.creatureDefinitionId,
      requestedVoiceId: preparation.voice?.requestedVoiceId,
      resolvedVoiceId: preparation.voice?.resolvedVoiceId,
      state: "preparing",
    });

    const previousTail =
      this.preparationTails.get(creatureId) ?? Promise.resolve();
    const task = previousTail
      .catch(() => undefined)
      .then(() => this.prepareLatest(preparation, generation));
    this.preparationTails.set(creatureId, task);
    void task
      .finally(() => {
        if (this.preparationTails.get(creatureId) === task) {
          this.preparationTails.delete(creatureId);
        }
      })
      .catch(() => undefined);
    return task;
  }

  releaseVoice(creatureId: string): void {
    this.preparationGenerations.set(
      creatureId,
      (this.preparationGenerations.get(creatureId) ?? 0) + 1
    );
    this.creatureBackends.get(creatureId)?.releaseVoice(creatureId);
    this.creatureBackends.delete(creatureId);
    this.voiceStatuses.delete(creatureId);
  }

  hasVoice(creatureId: string): boolean {
    return this.creatureBackends.get(creatureId)?.hasVoice(creatureId) ?? false;
  }

  getVoiceStatus(creatureId: string): AudioVoiceStatus | undefined {
    const status = this.voiceStatuses.get(creatureId);
    return status ? { ...status } : undefined;
  }

  getVoiceStatuses(): AudioVoiceStatus[] {
    return [...this.voiceStatuses.values()].map((status) => ({ ...status }));
  }

  schedule(event: PerformanceEvent, transport: AudioTransportSnapshot): void {
    this.creatureBackends.get(event.creatureId)?.schedule(event, transport);
  }

  setCreatureGain(creatureId: string, gainDb: number): void {
    this.creatureBackends.get(creatureId)?.setCreatureGain(creatureId, gainDb);
  }

  setCreaturePan(creatureId: string, pan: number): void {
    this.creatureBackends.get(creatureId)?.setCreaturePan(creatureId, pan);
  }

  setCreatureMuted(creatureId: string, muted: boolean): void {
    this.creatureBackends.get(creatureId)?.setCreatureMuted(creatureId, muted);
  }

  setCreatureArrangementGain(creatureId: string, gain: number): void {
    this.creatureBackends
      .get(creatureId)
      ?.setCreatureArrangementGain(creatureId, gain);
  }

  setCreatureSafetyGain(creatureId: string, gain: number): void {
    this.creatureBackends.get(creatureId)?.setCreatureSafetyGain(creatureId, gain);
  }

  async switchBackend(
    backendId: AudioBackendId,
    preparations: AudioVoicePreparation[]
  ): Promise<void> {
    const next = this.backends.get(backendId);
    if (!next) throw new Error(`Audio backend not registered: ${backendId}`);
    if (next === this.active) return;
    this.active.stopAll();
    await this.active.dispose();
    await next.initialize();
    for (const preparation of preparations) {
      await next.prepareVoice(preparation);
      this.creatureBackends.set(preparation.creatureId, next);
    }
    this.active = next;
    this.initializedBackends.add(next);
  }

  stopAll(): void {
    for (const backend of new Set(this.creatureBackends.values())) {
      backend.stopAll();
    }
  }

  private isLatest(creatureId: string, generation: number): boolean {
    return this.preparationGenerations.get(creatureId) === generation;
  }

  private async ensureInitialized(backend: AudioBackend): Promise<void> {
    if (this.initializedBackends.has(backend)) return;
    const existing = this.initializationPromises.get(backend);
    if (existing) return existing;
    const pending = backend
      .initialize()
      .then(() => {
        this.initializedBackends.add(backend);
      })
      .finally(() => {
        this.initializationPromises.delete(backend);
      });
    this.initializationPromises.set(backend, pending);
    return pending;
  }

  private fallbackPreparations(
    preparation: AudioVoicePreparation
  ): AudioVoicePreparation[] {
    if (!preparation.voice) return [preparation];
    const result: AudioVoicePreparation[] = [preparation];
    const queue = [...preparation.voice.manifest.fallbackVoiceIds];
    const visited = new Set([preparation.voice.manifest.id]);
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (visited.has(id)) continue;
      visited.add(id);
      const manifest = VOICE_BY_ID.get(id);
      if (!manifest) continue;
      result.push({
        ...preparation,
        voice: {
          requestedVoiceId: preparation.voice.requestedVoiceId,
          resolvedVoiceId: manifest.id,
          manifest,
          fallbackDepth: preparation.voice.fallbackDepth + result.length,
        },
      });
      queue.push(...manifest.fallbackVoiceIds);
    }
    return result;
  }

  private async prepareLatest(
    preparation: AudioVoicePreparation,
    generation: number
  ): Promise<void> {
    const creatureId = preparation.creatureId;
    if (!this.isLatest(creatureId, generation)) return;

    const previous = this.creatureBackends.get(creatureId);
    previous?.releaseVoice(creatureId);
    this.creatureBackends.delete(creatureId);

    const attempts = this.fallbackPreparations(preparation);
    let firstError: unknown;
    for (let index = 0; index < attempts.length; index += 1) {
      if (!this.isLatest(creatureId, generation)) return;
      const candidate = attempts[index];
      const requestedBackend = candidate.voice?.manifest.backend;
      const backend =
        (requestedBackend && this.backends.get(requestedBackend)) ?? this.active;
      try {
        await this.ensureInitialized(backend);
        if (!this.isLatest(creatureId, generation)) return;
        await backend.prepareVoice(candidate);
        if (!this.isLatest(creatureId, generation)) {
          backend.releaseVoice(creatureId);
          return;
        }
        this.creatureBackends.set(creatureId, backend);
        const fallbackReason =
          index > 0
            ? firstError instanceof Error
              ? firstError.message
              : String(firstError)
            : undefined;
        this.voiceStatuses.set(creatureId, {
          creatureId,
          creatureDefinitionId: preparation.creatureDefinitionId,
          requestedVoiceId: preparation.voice?.requestedVoiceId,
          resolvedVoiceId: candidate.voice?.resolvedVoiceId,
          backend: backend.id,
          state: index > 0 ? "fallback" : "ready",
          fallbackReason,
        });
        const details = {
          creatureId,
          creatureDefinitionId: preparation.creatureDefinitionId,
          requestedVoice: preparation.voice?.requestedVoiceId,
          resolvedVoice: candidate.voice?.resolvedVoiceId,
          backend: backend.id,
          soundFontUrl: candidate.voice?.manifest.asset?.url,
          bankMsb: candidate.voice?.manifest.gm?.bankMsb ?? 0,
          bankLsb: candidate.voice?.manifest.gm?.bankLsb ?? 0,
          program0: candidate.voice?.manifest.gm?.program0,
          fallbackReason,
        };
        if (index > 0) audioFallbackWarning(details);
        else audioDiagnostic("voice-ready", details);
        return;
      } catch (error) {
        firstError ??= error;
        backend.releaseVoice(creatureId);
        audioDiagnostic("voice-prepare-failed", {
          creatureId,
          creatureDefinitionId: preparation.creatureDefinitionId,
          requestedVoice: preparation.voice?.requestedVoiceId,
          resolvedVoice: candidate.voice?.resolvedVoiceId,
          backend: backend.id,
          soundFontUrl: candidate.voice?.manifest.asset?.url,
          reason: error instanceof Error ? error.message : String(error),
        });
      }
    }
    throw firstError instanceof Error
      ? firstError
      : new Error(`No audio backend could prepare ${creatureId}`);
  }
}
