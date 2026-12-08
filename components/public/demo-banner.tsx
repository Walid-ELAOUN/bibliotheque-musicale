import Link from "next/link";
import { FlaskConical } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="border-b border-gold-500/25 bg-gold-100/75 no-print">
      <div className="container-page flex flex-col gap-1.5 py-2 text-[11px] leading-relaxed text-gold-800 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <FlaskConical className="size-3.5 shrink-0" strokeWidth={1.7} />
          <span>
            <strong className="font-semibold">Mode démonstration.</strong>{" "}
            Artistes et chansons d’exemple, PDF sans paroles. Connectez Supabase
            pour publier votre bibliothèque.
          </span>
        </p>
        <Link
          href="/admin/login"
          className="shrink-0 font-semibold underline decoration-gold-600/40 underline-offset-2 hover:text-gold-900"
        >
          Configurer l’espace admin
        </Link>
      </div>
    </div>
  );
}
