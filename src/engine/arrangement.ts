/* ============================================================
   arrangement.ts — ArrangementDirector：编曲导演（§12）
   只负责：段落 / 主导 / 前中背景 / Fill / Solo / Break / Return /
   目标密度。不管具体音符。
   Loop Mode 自动推进；User-Control 由 Pending Command 驱动（§13 §19）。
   ============================================================ */

import type { Rng } from "./prng";
import type { SectionTemplate, SectionType, StyleProfile } from "./style";
import type { HarmonyBedAssignment } from "./harmonyBed";

export interface SectionState {
  type: SectionType;
  index: number; // 在 sectionTemplates 循环中的位置
  startBar: number;
  lengthBars: number;
  energy: number;
  soloist: boolean;
}

export type PendingCommandKind =
  | "next-section"
  | "set-lead"
  | "fill"
  | "solo"
  | "break"
  | "return"
  | "next-chord";

export interface PendingCommand {
  kind: PendingCommandKind;
  payload?: string;
}

export interface DirectorUpdate {
  announcements: { label: string; creatureId?: string }[];
  /** 本小节是否段尾（触发 Fill） */
  sectionEnd: boolean;
  /** 本小节是否触发 Fill（段尾或指令） */
  fillNow: boolean;
  chordAdvance: number; // next-chord 指令累计
}

export class ArrangementDirector {
  section: SectionState;
  leadCreatureId: string | undefined;
  sectionLocked = false;
  /** §11 Harmony Bed 分配：单 chord 虫自动 owner；多 chord 一只 bed 其余 comping/stab/color */
  harmonyBed: HarmonyBedAssignment = { secondaryChordCreatureIds: [] };
  private pending: PendingCommand[] = [];
  private fillQueued = false;
  private cyclePass = 0;

  private mode: "loop" | "user-control";
  private style: StyleProfile;

  constructor(mode: "loop" | "user-control", style: StyleProfile) {
    this.mode = mode;
    this.style = style;
    const t = style.sectionTemplates[0];
    this.section = {
      type: t.type,
      index: 0,
      startBar: 0,
      lengthBars: t.lengthBars,
      energy: t.energy,
      soloist: t.soloist,
    };
  }

  setStyle(style: StyleProfile): void {
    this.style = style;
  }

  setMode(mode: "loop" | "user-control"): void {
    this.mode = mode;
  }

  enqueue(cmd: PendingCommand): void {
    this.pending.push(cmd);
  }

  /**
   * §11 每段（每小节边界重估）分配 Harmony Bed Owner。
   * Owner 保持稳定：只有 owner 离场后才移交下一只 chord 虫。
   */
  assignHarmonyBed(chordCreatureIds: string[]): void {
    const ids = chordCreatureIds;
    if (this.harmonyBed.ownerCreatureId && ids.includes(this.harmonyBed.ownerCreatureId)) {
      this.harmonyBed.secondaryChordCreatureIds = ids.filter(
        (id) => id !== this.harmonyBed.ownerCreatureId
      );
      return;
    }
    this.harmonyBed.ownerCreatureId = ids[0];
    this.harmonyBed.secondaryChordCreatureIds = ids.slice(1);
  }

  private template(index: number): SectionTemplate {
    const tmpls = this.style.sectionTemplates;
    return tmpls[((index % tmpls.length) + tmpls.length) % tmpls.length];
  }

  private enterSection(index: number, bar: number, out: DirectorUpdate): void {
    const t = this.template(index);
    this.section = {
      type: t.type,
      index,
      startBar: bar,
      lengthBars: t.lengthBars,
      energy: t.energy,
      soloist: t.soloist,
    };
    const label =
      t.type === "break"
        ? "进入 Break"
        : t.type === "return"
          ? "回到 Groove"
          : t.type === "solo"
            ? "进入 Solo 段"
            : t.type === "intro"
              ? "Intro"
              : t.type === "variation"
                ? "进入 Variation"
                : "回到 Main";
    out.announcements.push({ label, creatureId: this.leadCreatureId });
  }

  /**
   * 每小节调用一次（在合法小节边界）。
   * Loop：自动推进段落；User-Control：只响应 Pending Command。
   */
  update(
    bar: number,
    rng: Rng,
    opts: {
      pickSoloLead: () => string | undefined;
    }
  ): DirectorUpdate {
    const out: DirectorUpdate = {
      announcements: [],
      sectionEnd: false,
      fillNow: false,
      chordAdvance: 0,
    };
    const sec = this.section;
    const sectionEndBar = sec.startBar + sec.lengthBars;
    const atSectionEnd = bar >= sectionEndBar;

    // ---- Pending Commands（§19：在合法边界提交）----
    for (const cmd of this.pending) {
      switch (cmd.kind) {
        case "next-section":
          this.enterSection(sec.index + 1, bar, out);
          break;
        case "set-lead":
          if (cmd.payload) {
            this.leadCreatureId = cmd.payload;
            out.announcements.push({ label: "指定主导", creatureId: cmd.payload });
          }
          break;
        case "fill":
          this.fillQueued = true;
          break;
        case "solo":
          this.leadCreatureId = cmd.payload ?? this.leadCreatureId;
          this.enterSection(this.findTemplateIndex("solo"), bar, out);
          break;
        case "break":
          this.enterSection(this.findTemplateIndex("break"), bar, out);
          break;
        case "return":
          this.enterSection(this.findTemplateIndex("main"), bar, out);
          out.announcements.push({ label: "Return Cue", creatureId: this.leadCreatureId });
          break;
        case "next-chord":
          out.chordAdvance++;
          break;
      }
    }
    this.pending = [];

    // ---- Loop 自动推进（§13）----
    if (this.mode === "loop" && atSectionEnd && !this.sectionLocked) {
      this.enterSection(this.section.index + 1, bar, out);
      if (this.section.index === 0) this.cyclePass++;
      // Solo 段自动指定 / 轮换主导（§14：仅在段落边界选择主导）
      if (this.section.soloist) {
        const lead = opts.pickSoloLead();
        if (lead && lead !== this.leadCreatureId) {
          this.leadCreatureId = lead;
          out.announcements.push({ label: `Solo: ${lead}`, creatureId: lead });
        }
      }
      if (this.section.type === "return") {
        out.announcements.push({ label: "Return Cue", creatureId: this.leadCreatureId });
      }
    }

    // ---- Fill：段尾 / 指令（§14：Fill 必须发生在合法段尾）----
    const nextEnd =
      this.section.startBar + this.section.lengthBars;
    out.sectionEnd = bar + 1 >= nextEnd;
    if (this.fillQueued || (out.sectionEnd && this.section.type !== "intro")) {
      out.fillNow = true;
      this.fillQueued = false;
    }
    void rng;
    return out;
  }

  private findTemplateIndex(type: SectionType): number {
    const i = this.style.sectionTemplates.findIndex((t) => t.type === type);
    return i >= 0 ? i : 1;
  }
}
