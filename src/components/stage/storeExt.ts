/* ============================================================
   storeExt.ts — 乐队感重构 store 扩展的临时类型封装
   TODO(audio-merge)：audio 代理正把以下 action / 状态合入 jamStore
   （mode/key/sectionLocked/chordLocked + setMode/setKey/setCreatureMixer/
   nextSection/lockSection/setLeadCreature/triggerFill/triggerSolo/
   triggerBreak/returnToGroove/nextChord/lockChord）。
   合并完成后本文件可删除，组件改为直接调用 useJamStore。
   在 stub 期 action 尚不存在时，调用为空操作（不崩溃），UI 先行可编译。
   ============================================================ */

import { useJamStore } from "@/state/jamStore";
import type { CreatureMixerPatch, JamMode } from "@/engine/types";

/** audio 代理将要合入 jamStore 的扩展形状（契约见引擎 types.ts §13/§18/§20） */
export interface JamStoreExtShape {
  mode: JamMode;
  key: string;
  sectionLocked: boolean;
  chordLocked: boolean;
  setMode(mode: JamMode): void;
  setKey(key: string): void;
  setCreatureMixer(id: string, patch: CreatureMixerPatch): void;
  nextSection(): void;
  lockSection(locked: boolean): void;
  setLeadCreature(id: string): void;
  triggerFill(): void;
  triggerSolo(id: string): void;
  triggerBreak(): void;
  returnToGroove(): void;
  nextChord(): void;
  lockChord(locked: boolean): void;
}

type ExtRead = Partial<JamStoreExtShape>;

/* ---------- 状态 hooks（store 尚未扩展时回退默认值） ---------- */

export function useJamMode(): JamMode {
  return useJamStore(
    (s) => (s as unknown as ExtRead).mode ?? "loop"
  );
}

export function useSectionLocked(): boolean {
  return useJamStore(
    (s) => (s as unknown as ExtRead).sectionLocked ?? false
  );
}

export function useChordLocked(): boolean {
  return useJamStore(
    (s) => (s as unknown as ExtRead).chordLocked ?? false
  );
}

/* ---------- action 封装（stub 期空操作，合并后直通 store） ---------- */

function call<A extends unknown[]>(name: keyof JamStoreExtShape, ...args: A): void {
  const fn = (useJamStore.getState() as unknown as Record<string, unknown>)[name];
  if (typeof fn === "function") (fn as (...a: A) => void)(...args);
}

export const extActions = {
  setMode: (mode: JamMode) => call("setMode", mode),
  setKey: (key: string) => call("setKey", key),
  setCreatureMixer: (id: string, patch: CreatureMixerPatch) =>
    call("setCreatureMixer", id, patch),
  nextSection: () => call("nextSection"),
  lockSection: (locked: boolean) => call("lockSection", locked),
  setLeadCreature: (id: string) => call("setLeadCreature", id),
  triggerFill: () => call("triggerFill"),
  triggerSolo: (id: string) => call("triggerSolo", id),
  triggerBreak: () => call("triggerBreak"),
  returnToGroove: () => call("returnToGroove"),
  nextChord: () => call("nextChord"),
  lockChord: (locked: boolean) => call("lockChord", locked),
};

/* ---------- 音色模式（audio 代理并行实现；契约：creature.soundMode + setSoundMode） ---------- */

export type SoundMode = "8bit" | "real";

/** 读取虫子的音色模式（view 尚未带字段时回退 8bit） */
export function getSoundMode(creature: object): SoundMode {
  return (creature as { soundMode?: SoundMode }).soundMode ?? "8bit";
}

/** 切换音色模式（切换后音频层重建该虫音色；stub 期空操作） */
export function setSoundMode(id: string, mode: SoundMode): void {
  const fn = (useJamStore.getState() as unknown as Record<string, unknown>).setSoundMode;
  if (typeof fn === "function") (fn as (i: string, m: SoundMode) => void)(id, mode);
}
