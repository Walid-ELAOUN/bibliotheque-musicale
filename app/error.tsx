"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { Button, buttonClasses } from "@/components/ui/button";

export default function RootError({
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
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-14">
      <div className="w-full max-w-md rounded-2xl border border-ink-900/10 bg-cream-50 p-7 text-center shadow-card">
        <LogoMark className="mx-auto size-11 opacity-70" />
        <span className="mx-auto mt-5 flex size-11 items-center justify-center rounded-full bg-bordeaux-50 text-bordeaux-700">
          <TriangleAlert className="size-5" strokeWidth={1.7} />
        </span>
        <h1 className="mt-4 font-display text-[2.1rem] leading-tight text-ink-950">
          Une erreur est survenue
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
          La page n’a pas pu s’afficher. Réessayez dans un instant : la
          bibliothèque reste accessible depuis l’accueil.
        </p>
        {error.digest ? (
          <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-ink-300">
            Référence : {error.digest}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={reset}>
            <RefreshCw className="size-4" strokeWidth={1.8} />
            Réessayer
          </Button>
          <Link href="/" className={buttonClasses("secondary", "md")}>
            Accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
