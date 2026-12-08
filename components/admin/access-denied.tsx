import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { adminSignOutAction } from "@/app/admin/actions/auth";
import { buttonClasses } from "@/components/ui/button";

export function AdminAccessDenied({
  email,
}: {
  email?: string | null;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream-100 px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-ink-900/10 bg-cream-50 p-7 text-center shadow-card">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-bordeaux-50 text-bordeaux-700">
          <ShieldAlert className="size-5" strokeWidth={1.7} />
        </span>
        <h1 className="mt-4 font-display text-[2rem] leading-tight text-ink-950">
          Accès refusé
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
          {email ? `Le compte ${email} ne possède pas` : "Ce compte ne possède pas"}{" "}
          le rôle administrateur. Demandez à un responsable du club de vous
          l’attribuer dans Supabase, puis reconnectez-vous.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <form action={adminSignOutAction}>
            <button type="submit" className={buttonClasses("primary", "md", "w-full")}>
              Se déconnecter
            </button>
          </form>
          <Link href="/" className={buttonClasses("secondary", "md", "w-full")}>
            Retour au site
          </Link>
        </div>
      </div>
    </div>
  );
}
