/* ============================================================
   INSECTRA — 灵感捕获 WAV 导出
   用 Tone.Offline 离线渲染最近 8 小节：
   - 事件来源与 midiExport 相同（engine.getEventsInRange 范围计算）；
   - 离线上下文内为每只虫创建 voice（soundVariant + soundMode +
     当前 mixer 音量/静音/solo 状态，听到的 = 导出的）；
   - 尾部追加 1 小节 reverb 尾巴；
   - 心跳不导出（仅引擎 musicalEvents）；
   - 渲染结果编码为 16-bit PCM WAV 触发下载。
   构建/SSR 安全：模块顶层不实例化任何 Tone 对象；
   离线 voice 不进全局 voices map，渲染结束随上下文一并释放。
   ============================================================ */

import * as Tone from "tone";
import type { CreatureView, JamEngineAPI } from "@/engine/types";
import type { SpeciesVoice } from "./synths";
import { createSpeciesVoice } from "./synths";
import { safetyGainFor } from "./scheduler";

export interface WavCaptureOptions {
  engine: JamEngineAPI;
  bpm: number;
  timeSignature: [number, number];
  /** 当前播放位置（拍），导出的上界 */
  currentBeat: number;
  /** 当前在场虫子（音色 / soundMode / mixer 状态来源） */
  creatures: CreatureView[];
  /** 捕获小节数，默认 8 */
  bars?: number;
}

export interface WavCaptureResult {
  fileName: string;
  seconds: number;
  eventCount: number;
  fromBeat: number;
  toBeat: number;
}

// ---------- 16-bit PCM WAV 编码 ----------

function writeString(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/** AudioBuffer → 16-bit PCM WAV（RIFF），交错多声道 */
function encodeWav16(audioBuffer: AudioBuffer): ArrayBuffer {
  const numCh = Math.max(1, audioBuffer.numberOfChannels);
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length;
  const blockAlign = numCh * 2; // 16-bit = 2 bytes
  const dataSize = length * blockAlign;

  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numCh, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numCh; ch++) {
    channels.push(audioBuffer.getChannelData(ch));
  }
  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const s = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return buffer;
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// ---------- 离线渲染入口 ----------

/** 离线渲染最近 N 小节为 WAV 并触发下载；无事件时返回 null */
export async function exportLastBarsWav(
  opts: WavCaptureOptions
): Promise<WavCaptureResult | null> {
  const bars = opts.bars ?? 8;
  const beatsPerBar = opts.timeSignature[0] * (4 / opts.timeSignature[1]);
  const toBeat = Math.max(opts.currentBeat, 0);
  const fromBeat = Math.max(0, toBeat - bars * beatsPerBar);

  const events = opts.engine
    .getEventsInRange(fromBeat, toBeat)
    .filter((ev) => ev.midiNotes && ev.midiNotes.length > 0);
  if (events.length === 0) return null;

  const secPerBeat = 60 / opts.bpm;
  // 尾部追加 1 小节让 reverb/delay 自然衰减
  const renderSeconds = (toBeat - fromBeat + beatsPerBar) * secPerBeat + 0.1;

  const creatureById = new Map(opts.creatures.map((c) => [c.id, c]));
  const anySolo = opts.creatures.some((c) => c.soloed ?? false);
  const audibleCount = opts.creatures.filter(
    (c) => !(c.muted ?? false) && (!anySolo || (c.soloed ?? false))
  ).length;
  const safetyGain = safetyGainFor(audibleCount);

  const toneBuffer = await Tone.Offline((ctx) => {
    // beatsToSeconds 依赖当前上下文 transport bpm，离线侧对齐到导出 bpm
    ctx.transport.bpm.value = opts.bpm;
    // 离线主总线：Limiter 峰值保护（与在线 mixer 链路一致）
    const master = new Tone.Limiter(-1).toDestination();

    // 离线 voice 按需创建（惰性，只建真正发声的虫），不进全局 voices map
    const offlineVoices = new Map<string, SpeciesVoice>();
    const getVoice = (creatureId: string): SpeciesVoice | undefined => {
      let v = offlineVoices.get(creatureId);
      if (v) return v;
      const c = creatureById.get(creatureId);
      if (!c) return undefined; // 已离场且不在场的虫无法确定音色，跳过
      v = createSpeciesVoice(
        c.species,
        c.soundVariant,
        creatureId,
        c.soundMode ?? "8bit",
        master,
        c.creatureDefinitionId
      );
      // mixer 状态快照：音量 / 静音 / solo + 编曲增益/安全增益（听到的 = 导出的）
      v.setVolumeDb(c.volumeDb ?? 0);
      v.setMuted((c.muted ?? false) || (anySolo && !(c.soloed ?? false)));
      v.setArrangementGain?.(c.arrangementGain ?? 1);
      v.setSafetyGain?.(safetyGain);
      offlineVoices.set(creatureId, v);
      return v;
    };

    for (const ev of events) {
      const voice = getVoice(ev.creatureId);
      if (!voice) continue;
      const t = (ev.startBeat - fromBeat) * secPerBeat;
      if (t < 0) continue;
      voice.trigger(ev.midiNotes, ev.durationBeats, ev.velocity, t);
    }
    // 离线 voice 随 OfflineContext 渲染结束一并销毁，无需显式 dispose
  }, renderSeconds);

  const audioBuffer = toneBuffer.get();
  if (!audioBuffer) return null;

  const startBar = Math.floor(fromBeat / beatsPerBar) + 1;
  const endBar = startBar + bars - 1;
  const pad = (n: number): string => String(Math.max(0, n)).padStart(3, "0");
  const fileName = `insectra_bars${pad(startBar)}-${pad(endBar)}_bpm${Math.round(opts.bpm)}.wav`;

  const wav = encodeWav16(audioBuffer);
  downloadBlob(new Blob([wav], { type: "audio/wav" }), fileName);

  return {
    fileName,
    seconds: renderSeconds,
    eventCount: events.length,
    fromBeat,
    toBeat,
  };
}
