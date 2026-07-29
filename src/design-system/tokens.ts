export const insectraTokens = {
  color: {
    void: "var(--bg-void)",
    app: "var(--bg-app)",
    panel: "var(--bg-panel)",
    raised: "var(--bg-raised)",
    inset: "var(--bg-inset)",
    line: "var(--line)",
    lineStrong: "var(--line-strong)",
    cream: "var(--cream)",
    creamDim: "var(--cream-dim)",
    creamMute: "var(--cream-mute)",
    amber: "var(--amber)",
    amberHigh: "var(--amber-hi)",
    signalGood: "var(--signal-good)",
    signalEdge: "var(--signal-edge)",
    signalChaos: "var(--signal-chaos)",
  },
  radius: {
    control: 2,
    panel: 0,
    pill: 999,
  },
  spacing: {
    hairline: 1,
    compact: 4,
    control: 8,
    section: 12,
    panel: 16,
    page: 24,
  },
  motion: {
    instant: 60,
    quick: 100,
    enter: 180,
  },
} as const;

export type InsectraTokens = typeof insectraTokens;

