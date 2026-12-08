import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "navy",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  accent?: "navy" | "gold" | "ink";
}) {
  const accents = {
    navy: "bg-navy-50 text-navy-700 ring-navy-700/10",
    gold: "bg-gold-100 text-gold-700 ring-gold-500/20",
    ink: "bg-cream-200 text-ink-700 ring-ink-900/10",
  } as const;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-400">
            {label}
          </p>
          <p className="mt-2 font-display text-[2.35rem] font-medium leading-none tracking-[-0.03em] text-ink-950">
            {value}
          </p>
          {hint ? <p className="mt-2 text-[12px] text-ink-500">{hint}</p> : null}
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
            accents[accent],
          )}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}
