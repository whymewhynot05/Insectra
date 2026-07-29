/* ============================================================
   overlay.ts — InteractionOverlay：旧互动系统的降级保留（§15）
   A、B 都持续演奏 → B 的下一乐句引用 A 的节奏或音高轮廓。
   互动只修改 Phrase 的 10%—30%：乐句结尾 / 重音 / 局部轮廓。
   不再轮流说话。
   ============================================================ */

import type { CreaturePreset, MusicalEvent, RelationshipEvent, Species } from "./types";
import type { Rng } from "./prng";
import type { InteractionHabits } from "./interactions";
import type { RelNote } from "./phrases";
import { quantizeBeats } from "./timeline";

export interface OverlayTarget {
  creatureId: string;
  creatureName: string;
  species: Species;
  motifId?: string;
  notes: RelNote[];
  influence: number;
}

export interface OverlayOutcome {
  notes: RelNote[];
  modified: number;
  interaction?: MusicalEvent["interaction"];
  sourceMotifId?: string;
  relType?: RelationshipEvent["type"];
  relLabel?: string;
  relTargetId?: string;
}

type OverlayBehavior =
  | "none"
  | "respond"
  | "imitate"
  | "take-over"
  | "contradict"
  | "interrupt"
  | "leave-space";

function behaviorFor(p: CreaturePreset["primaryInteraction"]): OverlayBehavior {
  switch (p) {
    case "respond":
      return "respond";
    case "imitate":
      return "imitate";
    case "interrupt":
      return "interrupt";
    case "contradict":
      return "contradict";
    case "leave-space":
      return "leave-space";
    case "follow":
    case "persist":
      return "none";
  }
}

/**
 * 在乐句边界应用 overlay。maxRatio 上限 0.3（§15）。
 * 返回修改后的音符与气泡信息。
 */
export function applyInteractionOverlay(
  rng: Rng,
  creature: CreaturePreset,
  habits: InteractionHabits,
  ownNotes: RelNote[],
  targets: OverlayTarget[],
  maxRatio: number
): OverlayOutcome {
  if (ownNotes.length === 0) return { notes: ownNotes, modified: 0 };

  // 候选权重：主性格 80% / 次性格 20%（§7.5），none 兜底
  const candidates: OverlayBehavior[] = [
    "none",
    "respond",
    "imitate",
    "take-over",
    "contradict",
    "interrupt",
    "leave-space",
  ];
  const w = candidates.map(() => 0.05);
  w[0] = 1.3; // 大多数时候不动（互动是修饰，不是主体）
  const boost = (b: OverlayBehavior, v: number) => {
    w[candidates.indexOf(b)] += v;
  };
  boost(behaviorFor(creature.primaryInteraction), 0.8 * 1.6);
  boost(behaviorFor(creature.secondaryInteraction), 0.2 * 1.6);
  w[candidates.indexOf("respond")] *= habits.respondAfterPhrase;
  w[candidates.indexOf("take-over")] *= habits.respondAfterPhrase;
  w[candidates.indexOf("imitate")] *= habits.imitateNearbyMotif;
  w[candidates.indexOf("interrupt")] *= habits.interruptLongPhrase;
  w[candidates.indexOf("leave-space")] *= habits.leaveSpaceAfterDensity;
  if (targets.length === 0) {
    for (const b of ["respond", "imitate", "take-over", "contradict", "interrupt"] as const) {
      w[candidates.indexOf(b)] = 0;
    }
  }

  const behavior = rng.weighted(candidates, w);
  if (behavior === "none") return { notes: ownNotes, modified: 0 };

  const pickTarget = (): OverlayTarget | null => {
    if (targets.length === 0) return null;
    const tw = targets.map((t) => 1 + t.influence * 2);
    return rng.weighted(targets, tw);
  };

  const maxEdit = Math.max(1, Math.floor(ownNotes.length * maxRatio));
  const notes = ownNotes.map((n) => ({ ...n }));

  switch (behavior) {
    case "leave-space": {
      // 乐句结尾留白（§15 可修改项）
      const cut = Math.min(maxEdit, Math.ceil(notes.length * 0.2));
      notes.splice(Math.max(0, notes.length - cut), cut);
      return { notes, modified: cut };
    }
    case "contradict": {
      const t = pickTarget();
      const axis = notes.length > 0 ? notes[0].pitchOffset : 0;
      const k = Math.min(maxEdit, notes.length);
      for (let i = notes.length - k; i < notes.length; i++) {
        notes[i].pitchOffset = axis - (notes[i].pitchOffset - axis);
      }
      return {
        notes,
        modified: k,
        interaction: { type: "contradict", targetCreatureId: t?.creatureId },
        sourceMotifId: t?.motifId,
        relType: "respond",
        relLabel: t ? `反驳 ${t.creatureName}` : "反驳",
        relTargetId: t?.creatureId,
      };
    }
    case "interrupt": {
      const t = pickTarget();
      const occupied = new Set(notes.map((n) => n.offsetBeats.toFixed(4)));
      let added = 0;
      for (const off of [0, 0.25]) {
        if (added >= 2) break;
        if (!occupied.has(off.toFixed(4))) {
          notes.push({
            offsetBeats: off,
            durationBeats: 0.25,
            pitchOffset: 0,
            velocity: 112,
            accent: true,
            piece: creature.species === "drum" ? 49 : undefined, // crash
          });
          added++;
        }
      }
      notes.sort((a, b) => a.offsetBeats - b.offsetBeats);
      return {
        notes,
        modified: added,
        interaction: { type: "interrupt", targetCreatureId: t?.creatureId },
        relType: "interrupt",
        relLabel: t ? `打断 ${t.creatureName}` : "打断",
        relTargetId: t?.creatureId,
      };
    }
    case "take-over":
    case "respond":
    case "imitate": {
      const t = pickTarget();
      if (!t || t.notes.length === 0) return { notes: ownNotes, modified: 0 };
      const k = Math.min(maxEdit, notes.length, t.notes.length);
      // 引用对方的节奏或音高轮廓（§15 新定义）
      const useRhythm = creature.species === "drum" || t.species === "drum" || behavior === "imitate";
      for (let i = 0; i < k; i++) {
        const src = t.notes[Math.floor((i / k) * t.notes.length)];
        const dstIdx = Math.floor((i / k) * notes.length);
        if (useRhythm) {
          // 保留自己音高，采用对方节奏落点
          notes[dstIdx].offsetBeats = quantizeBeats(src.offsetBeats);
        } else {
          // 保留自己节奏，采用对方音高轮廓
          notes[dstIdx].pitchOffset = src.pitchOffset;
        }
      }
      // 去重（改节奏可能撞位）
      const seen = new Set<string>();
      const deduped = notes.filter((n) => {
        const key = `${n.offsetBeats.toFixed(4)}|${n.pitchOffset}|${n.piece ?? ""}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const typeLabel =
        behavior === "take-over" ? "接过" : behavior === "imitate" ? "改写" : "回应";
      return {
        notes: deduped,
        modified: k,
        interaction: {
          type: behavior === "take-over" ? "take-over" : behavior === "imitate" ? "imitate" : "respond",
          targetCreatureId: t.creatureId,
        },
        sourceMotifId: t.motifId,
        relType: behavior === "take-over" ? "take-over" : behavior === "imitate" ? "rewrite" : "respond",
        relLabel: behavior === "take-over" ? `接过 ${t.creatureName} 的动机` : `${typeLabel} ${t.creatureName}`,
        relTargetId: t.creatureId,
      };
    }
  }
}
