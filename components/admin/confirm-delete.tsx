"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, TriangleAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/action-result";
import { Button } from "@/components/ui/button";

export function ConfirmDelete({
  action,
  title,
  description,
  confirmLabel = "Supprimer définitivement",
  successMessage = "Suppression effectuée.",
  redirectTo,
  compact = false,
}: {
  action: () => Promise<ActionResult>;
  title: string;
  description: string;
  confirmLabel?: string;
  successMessage?: string;
  redirectTo?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy]);

  async function confirm() {
    setBusy(true);
    try {
      const result = await action();
      if (!result.ok) {
        toast.error(result.error);
        setBusy(false);
        return;
      }
      toast.success(successMessage);
      if ("warning" in result && result.warning) {
        toast.warning(result.warning);
      }
      setOpen(false);
      setBusy(false);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch {
      toast.error("La suppression a échoué. Veuillez réessayer.");
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="text-bordeaux-700 hover:bg-bordeaux-50 hover:text-bordeaux-800"
        aria-label={compact ? "Supprimer" : undefined}
      >
        <Trash2 className="size-3.5" strokeWidth={1.8} />
        {compact ? null : "Supprimer"}
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => (!busy ? setOpen(false) : undefined)}
            className="absolute inset-0 bg-ink-950/55 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-title"
            className="relative w-full max-w-md animate-rise rounded-2xl border border-ink-900/10 bg-cream-50 p-6 shadow-soft"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-bordeaux-50 text-bordeaux-700">
              <TriangleAlert className="size-5" strokeWidth={1.7} />
            </span>
            <h2
              id="confirm-delete-title"
              className="mt-4 font-display text-2xl leading-tight text-ink-950"
            >
              {title}
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
              {description}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setOpen(false)}
                disabled={busy}
              >
                Annuler
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={confirm}
                disabled={busy}
              >
                {busy ? (
                  <Loader2 className="size-4 animate-spin" strokeWidth={1.8} />
                ) : (
                  <Trash2 className="size-4" strokeWidth={1.8} />
                )}
                {busy ? "Suppression…" : confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
