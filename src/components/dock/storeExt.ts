/* storeExt — Dock 对 store 新 API 的临时封装（乐队感重构对接）
   TODO(audio-agent)：setCreatureMixer / captureWav 由 audio 代理在 jamStore.ts
   实现后，请改为直接 store 订阅并删除本文件。
   契约见 engine/types.ts → CreatureMixerPatch / JamEngineAPI.setCreatureMixer，
   以及新契约 action captureWav(): void（下载最近 8 小节 WAV 音频）。 */

import type { CreatureMixerPatch } from "@/engine/types";
import { useJamStore } from "@/state/jamStore";

/** 每虫 mixer 补丁（音量/静音/独奏）。store action 未就绪时静默降级为 no-op。 */
export function setCreatureMixer(id: string, patch: CreatureMixerPatch): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const state = useJamStore.getState() as any;
  if (typeof state.setCreatureMixer === "function") {
    state.setCreatureMixer(id, patch);
  }
}

/** 导出最近 8 小节 WAV（立体声混音，当前音色实际发声）。action 未就绪时 no-op。 */
export function captureWav(): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const state = useJamStore.getState() as any;
  if (typeof state.captureWav === "function") {
    state.captureWav();
  }
}
