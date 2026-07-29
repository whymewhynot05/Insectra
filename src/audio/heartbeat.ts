/* ============================================================
   INSECTRA — 隐藏心跳声部（方案 §11.1）
   短促 click / 木鱼感，三种 heartbeatMode：
   - always-audible        常响
   - audible-on-instability 仅 stability 低（接近失控）时响
   - internal-only         不响（内部引力由引擎负责，本模块静音）
   音量随 heartbeatStrength 缩放。
   构建/SSR 安全：createHeartbeat() 在 boot() 后才被调用。
   ============================================================ */

import * as Tone from "tone";
import type { HeartbeatMode } from "@/engine/types";

export interface HeartbeatEnv {
  heartbeatMode: HeartbeatMode;
  heartbeatStrength: number; // 0–1
  stability: number; // 0–1，<0.35 = 失控边缘
}

export interface Heartbeat {
  /** 注册到 Tone.Transport 的 4 分音符 repeat（Transport 启动后生效） */
  start(): void;
  stop(): void;
  /** 每个 16 分帧由 scheduler 调用，更新可听度参数 */
  update(env: HeartbeatEnv): void;
  dispose(): void;
}

/** stability 低于此阈值时 audible-on-instability 开始淡入 */
const INSTABILITY_THRESHOLD = 0.4;

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

export function createHeartbeat(): Heartbeat {
  // 木鱼感 click：高调 MembraneSynth，极短衰减
  const synth = new Tone.MembraneSynth({
    pitchDecay: 0.012,
    octaves: 2.2,
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 0.09, sustain: 0, release: 0.05 },
  });
  const gain = new Tone.Gain(0);
  synth.chain(gain, Tone.getDestination());

  let env: HeartbeatEnv = {
    heartbeatMode: "internal-only",
    heartbeatStrength: 0.5,
    stability: 0.8,
  };
  let repeatId: number | null = null;
  let beatCount = 0;

  const audibleGain = (): number => {
    const strength = clamp01(env.heartbeatStrength);
    switch (env.heartbeatMode) {
      case "always-audible":
        return strength;
      case "audible-on-instability": {
        const deficit = clamp01(
          (INSTABILITY_THRESHOLD - env.stability) / INSTABILITY_THRESHOLD
        );
        return strength * deficit;
      }
      case "internal-only":
        return 0;
    }
  };

  return {
    start() {
      if (repeatId !== null) return;
      const transport = Tone.getTransport();
      repeatId = transport.scheduleRepeat((time) => {
        const g = audibleGain();
        if (g <= 0.001) {
          beatCount += 1;
          return;
        }
        gain.gain.setValueAtTime(g * 0.9, time);
        // 木鱼：强拍低、弱拍高，双音交替出 click 感
        const note = beatCount % 4 === 0 ? "G4" : "C5";
        synth.triggerAttackRelease(note, "32n", time, 0.85);
        beatCount += 1;
      }, "4n");
    },
    stop() {
      if (repeatId !== null) {
        Tone.getTransport().clear(repeatId);
        repeatId = null;
      }
    },
    update(next) {
      env = next;
    },
    dispose() {
      if (repeatId !== null) {
        Tone.getTransport().clear(repeatId);
        repeatId = null;
      }
      synth.dispose();
      gain.dispose();
    },
  };
}
