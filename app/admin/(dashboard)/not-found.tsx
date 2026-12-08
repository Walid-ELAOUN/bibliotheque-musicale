import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-ink-900/10 bg-cream-50 px-6 py-12 text-center shadow-card">
      <span className="flex size-12 items-center justify-center rounded-full bg-gold-100 text-gold-700">
        <SearchX className="size-5" strokeWidth={1.7} />
      </span>
      <h1 className="mt-4 font-display text-[2rem] leading-tight text-ink-950">
        Élément introuvable
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
        Cet artiste ou cette chanson n’existe plus, ou son adresse est
        incorrecte.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link href="/admin" className={buttonClasses("primary", "md")}>
          <ArrowLeft className="size-4" strokeWidth={1.8} />
          Tableau de bord
        </Link>
        <Link href="/admin/chansons" className={buttonClasses("secondary", "md")}>
          Toutes les chansons
        </Link>
      </div>
    </div>
  );
}
