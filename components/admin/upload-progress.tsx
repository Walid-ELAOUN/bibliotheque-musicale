"use client";

import { Loader2 } from "lucide-react";

export function UploadProgress({
  value,
  label = "Import du fichier",
}: {
  value: number;
  label?: string;
}) {
  return (
    <div className="rounded-xl border border-gold-500/25 bg-gold-100/50 px-3.5 py-3">
      <div className="flex items-center justify-between gap-3 text-[12px] font-medium text-gold-800">
        <span className="inline-flex items-center gap-2">
          <Loader2 className="size-3.5 animate-spin" strokeWidth={1.9} />
          {label}
        </span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-gold-500/20"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <div
          className="h-full rounded-full bg-gold-600 transition-[width] duration-200"
          style={{ width: `${Math.max(4, value)}%` }}
        />
      </div>
    </div>
  );
}
