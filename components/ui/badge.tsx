import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: "neutral" | "gold" | "navy" | "success" | "demo";
  className?: string;
}) {
  const styles = {
    neutral: "border-ink-900/10 bg-cream-50/80 text-ink-600",
    gold: "border-gold-500/30 bg-gold-100/70 text-gold-800",
    navy: "border-navy-700/15 bg-navy-50 text-navy-700",
    success: "border-emerald-700/15 bg-emerald-50 text-emerald-800",
    demo: "border-gold-500/40 bg-gold-100 text-gold-800",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]",
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-900/15 bg-cream-50/50 px-6 py-14 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-gold-500/30 bg-gold-100/60 text-gold-700">
          {icon}
        </div>
      ) : null}
      <h3 className="font-display text-2xl text-ink-900">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
