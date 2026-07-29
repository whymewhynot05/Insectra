/* ============================================================
   INSECTRA — 灵感捕获 MIDI 导出（方案 §15.1 / §15.2）
   从 engine.getEventsInRange(最近 8 小节) 取事件生成 .mid：
   - per-creature  每虫一轨（默认），轨道名 `BASS-01 · Acid Pulse`
   - per-species   每物种一轨
   - per-function  按 Bass / Lead / Chord / Percussion 分轨
   设置正确 BPM 与拍号；鼓/打击轨用 GM channel 10。
   纯数据模块（@tonejs/midi 无 Web Audio 依赖），可安全顶层 import。
   ============================================================ */

import { Midi } from "@tonejs/midi";
import type {
  CreatureView,
  JamEngineAPI,
  MusicalEvent,
  Species,
  TrackMode,
} from "@/engine/types";
import { SPECIES_META } from "@/engine/types";

export interface CaptureOptions {
  engine: JamEngineAPI;
  mode: TrackMode;
  bpm: number;
  timeSignature: [number, number];
  /** 当前播放位置（拍），导出的上界 */
  currentBeat: number;
  /** 当前在场虫子（用于轨道命名与物种/角色查找） */
  creatures: CreatureView[];
  /** 捕获小节数，默认 8 */
  bars?: number;
}

export interface CaptureResult {
  fileName: string;
  trackCount: number;
  noteCount: number;
  fromBeat: number;
  toBeat: number;
}

const GM_DRUM_CHANNEL = 9; // 0-indexed = GM channel 10

interface TrackBucket {
  name: string;
  isDrum: boolean;
  events: MusicalEvent[];
}

function displayName(creatures: CreatureView[], creatureId: string): string {
  const c = creatures.find((x) => x.id === creatureId);
  return c?.name && c.name.length > 0 ? c.name : creatureId;
}

function speciesOf(creatures: CreatureView[], creatureId: string): Species | null {
  return creatures.find((x) => x.id === creatureId)?.species ?? null;
}

/** 按分轨方式把事件装进轨道桶 */
function bucketize(
  events: MusicalEvent[],
  mode: TrackMode,
  creatures: CreatureView[]
): TrackBucket[] {
  const buckets = new Map<string, TrackBucket>();
  const getBucket = (key: string, name: string, isDrum: boolean): TrackBucket => {
    let b = buckets.get(key);
    if (!b) {
      b = { name, isDrum, events: [] };
      buckets.set(key, b);
    }
    return b;
  };

  for (const ev of events) {
    if (mode === "per-creature") {
      const c = creatures.find((x) => x.id === ev.creatureId);
      const name = c
        ? `${displayName(creatures, ev.creatureId)} · ${c.soundVariant}`
        : ev.creatureId;
      getBucket(ev.creatureId, name, ev.role === "percussion").events.push(ev);
    } else if (mode === "per-species") {
      const sp = speciesOf(creatures, ev.creatureId);
      const key = sp ?? "unknown";
      const name = sp
        ? `${sp.toUpperCase()} · ${SPECIES_META[sp].labelEn}`
        : "UNKNOWN";
      getBucket(key, name, sp === "drum").events.push(ev);
    } else {
      // per-function：Bass / Lead / Chord / Percussion
      const role = ev.role;
      const name = role.toUpperCase();
      getBucket(role, name, role === "percussion").events.push(ev);
    }
  }

  // 稳定的轨道顺序：功能序 → 名称序
  const roleOrder = ["percussion", "bass", "chord", "lead"];
  return [...buckets.values()].sort((a, b) => {
    if (mode === "per-function") {
      return roleOrder.indexOf(a.name.toLowerCase()) - roleOrder.indexOf(b.name.toLowerCase());
    }
    return a.name.localeCompare(b.name);
  });
}

function timestampLabel(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  );
}

/** 生成 MIDI 并触发浏览器下载；无事件时返回 null */
export function exportLastBarsMidi(opts: CaptureOptions): CaptureResult | null {
  const bars = opts.bars ?? 8;
  const beatsPerBar = opts.timeSignature[0] * (4 / opts.timeSignature[1]);
  const toBeat = Math.max(opts.currentBeat, 0);
  const fromBeat = Math.max(0, toBeat - bars * beatsPerBar);

  const events = opts.engine
    .getEventsInRange(fromBeat, toBeat)
    .filter((ev) => ev.midiNotes && ev.midiNotes.length > 0);
  if (events.length === 0) return null;

  const midi = new Midi();
  midi.header.setTempo(opts.bpm);
  midi.header.timeSignatures = [
    { ticks: 0, timeSignature: [opts.timeSignature[0], opts.timeSignature[1]] },
  ];
  const ppq = midi.header.ppq;

  let noteCount = 0;
  for (const bucket of bucketize(events, opts.mode, opts.creatures)) {
    const track = midi.addTrack();
    track.name = bucket.name;
    if (bucket.isDrum) {
      track.channel = GM_DRUM_CHANNEL;
    }
    for (const ev of bucket.events) {
      const startBeats = ev.startBeat - fromBeat; // 导出片段以 0 为起点
      const durationTicks = Math.max(1, Math.round(ev.durationBeats * ppq));
      for (const n of ev.midiNotes) {
        track.addNote({
          midi: Math.min(127, Math.max(0, Math.round(n))),
          ticks: Math.max(0, Math.round(startBeats * ppq)),
          durationTicks,
          velocity: Math.min(1, Math.max(0.01, ev.velocity)),
        });
        noteCount += 1;
      }
    }
  }

  const fileName = `insectra_${opts.mode}_${timestampLabel()}.mid`;
  const bytes = midi.toArray();
  const blob = new Blob([bytes.slice().buffer], { type: "audio/midi" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);

  return {
    fileName,
    trackCount: midi.tracks.length,
    noteCount,
    fromBeat,
    toBeat,
  };
}
