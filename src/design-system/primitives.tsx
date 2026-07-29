import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InsectraPanelProps extends HTMLAttributes<HTMLElement> {
  as?: "section" | "aside" | "div";
  tone?: "panel" | "raised" | "inset";
}

export function InsectraPanel({
  as: Tag = "section",
  tone = "panel",
  className,
  ...props
}: InsectraPanelProps) {
  return (
    <Tag
      className={cn(
        "border border-line",
        tone === "panel" && "bg-panel",
        tone === "raised" && "bg-raised",
        tone === "inset" && "bg-inset",
        className
      )}
      {...props}
    />
  );
}

export function DataLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-mono-data text-[9px] uppercase tracking-[0.08em] text-cream-mute",
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusLamp({
  state = "idle",
  label,
  className,
}: {
  state?: "idle" | "good" | "edge" | "chaos";
  label: string;
  className?: string;
}) {
  const color = {
    idle: "var(--cream-mute)",
    good: "var(--signal-good)",
    edge: "var(--signal-edge)",
    chaos: "var(--signal-chaos)",
  }[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono-data text-[10px] text-cream-dim",
        className
      )}
    >
      <span
        aria-hidden
        className="block size-1.5"
        style={{
          backgroundColor: color,
          boxShadow: state === "idle" ? "none" : `0 0 4px ${color}`,
        }}
      />
      {label}
    </span>
  );
}

export function HairlineSection({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-t border-line px-3 py-3", className)}>
      {children}
    </div>
  );
}

