/* ============================================================
   memory.ts — 滚动事件缓冲 + 短期记忆（§9.2 / §15.1）
   - 引擎级滚动缓冲：保留至少 16 小节的音乐/关系事件供
     getEventsInRange / MIDI 导出查询；
   - 感知窗口：所有观察只取最近 2—4 小节（§9.2）。
   ============================================================ */

import type { MusicalEvent, RelationshipEvent } from "./types";

/** 缓冲保留时长（小节）：>16 小节，给捕获 8 小节留足余量 */
const KEEP_BARS = 24;

export class EventBuffer<T extends { startBeat: number }> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  /** 裁剪早于 cutoff 的事件 */
  prune(cutoffBeat: number): void {
    if (this.items.length === 0) return;
    let i = 0;
    while (i < this.items.length && this.items[i].startBeat < cutoffBeat) i++;
    if (i > 0) this.items.splice(0, i);
  }

  range(fromBeat: number, toBeat: number): T[] {
    return this.items.filter((e) => e.startBeat >= fromBeat && e.startBeat < toBeat);
  }

  /** 删除满足条件的事件（离场淡出结束时清理未发声尾部） */
  removeWhere(pred: (e: T) => boolean): void {
    this.items = this.items.filter((e) => !pred(e));
  }

  get all(): readonly T[] {
    return this.items;
  }

  clear(): void {
    this.items = [];
  }
}

export class EngineMemory {
  readonly musical = new EventBuffer<MusicalEvent>();
  readonly relationship = new EventBuffer<RelationshipEvent>();
  private readonly beatsPerBar: () => number;

  constructor(beatsPerBar: () => number) {
    this.beatsPerBar = beatsPerBar;
  }

  prune(currentBeat: number): void {
    const cutoff = currentBeat - KEEP_BARS * this.beatsPerBar();
    this.musical.prune(cutoff);
    this.relationship.prune(cutoff);
  }

  /** §9.2 感知窗口：最近 2—4 小节 */
  recentMusical(currentBeat: number, bars = 2): MusicalEvent[] {
    return this.musical.range(currentBeat - bars * this.beatsPerBar(), currentBeat);
  }

  recentRelationship(currentBeat: number, bars = 4): RelationshipEvent[] {
    return this.relationship.range(currentBeat - bars * this.beatsPerBar(), currentBeat);
  }

  clear(): void {
    this.musical.clear();
    this.relationship.clear();
  }
}
