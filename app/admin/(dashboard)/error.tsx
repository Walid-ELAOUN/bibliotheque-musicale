"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-ink-900/10 bg-cream-50 px-6 py-12 text-center shadow-card">
      <span className="flex size-12 items-center justify-center rounded-full bg-bordeaux-50 text-bordeaux-700">
        <TriangleAlert className="size-5" strokeWidth={1.7} />
      </span>
      <h1 className="mt-4 font-display text-[2rem] leading-tight text-ink-950">
        Une erreur est survenue
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
        L’espace d’administration n’a pas pu charger cette page. Vos données
        restent intactes. Réessayez ou revenez au tableau de bord.
      </p>
      {error.digest ? (
        <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-ink-300">
          Référence : {error.digest}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button onClick={reset} variant="primary">
          <RefreshCw className="size-4" strokeWidth={1.8} />
          Réessayer
        </Button>
        <Link href="/admin" className={buttonClasses("secondary", "md")}>
          Tableau de bord
        </Link>
      </div>
    </div>
  );
}
