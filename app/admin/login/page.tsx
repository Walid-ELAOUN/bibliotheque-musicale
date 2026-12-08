import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Info, ShieldCheck } from "lucide-react";
import { adminSignOutAction } from "@/app/admin/actions/auth";
import { LoginForm } from "@/components/admin/login-form";
import { SiteLogo } from "@/components/site-logo";
import { getAdminSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connexion administrateur",
  robots: { index: false, follow: false },
};

function safeNextPath(value: string | undefined): string {
  if (!value) return "/admin";
  if (!value.startsWith("/admin") || value.startsWith("//")) return "/admin";
  return value;
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ suivant?: string }>;
}) {
  const [settings, session, params] = await Promise.all([
    getSettings(),
    getAdminSession(),
    searchParams,
  ]);

  if (session?.profile?.role === "admin") redirect("/admin");

  const next = safeNextPath(params.suivant);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* Panneau de présentation ---------------------------------------- */}
      <aside className="relative hidden overflow-hidden bg-ink-950 text-cream-200 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
        >
          <div className="absolute -left-24 top-1/4 size-[28rem] rounded-full border border-gold-500/15" />
          <div className="absolute -left-10 top-1/3 size-[20rem] rounded-full border border-gold-500/10" />
          <div className="absolute bottom-0 right-0 h-[24rem] w-[24rem] rounded-tl-full bg-gradient-to-tl from-gold-500/[0.06] to-transparent" />
        </div>

        <div className="relative px-10 pt-10">
          <SiteLogo
            clubName={settings.club_name}
            tagline={settings.tagline}
            logoUrl={settings.logo_url}
            tone="cream"
          />
        </div>

        <div className="relative px-10 pb-14">
          <p className="font-arabic text-xl text-gold-400/80" dir="rtl" lang="ar">
            مكتبة الأغاني
          </p>
          <h2 className="mt-5 max-w-md font-display text-[2.9rem] leading-[0.95] text-cream-50">
            L’administration de votre{" "}
            <span className="italic text-gold-300">bibliothèque</span>
          </h2>
          <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-cream-200/50">
            Gérez les artistes, importez les paroles et partagez le QR Code du
            club. Un espace réservé aux responsables.
          </p>

          <div className="mt-8 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-cream-200/35">
            <span className="flex size-8 items-center justify-center rounded-full border border-gold-500/25 text-gold-400/80">
              <ShieldCheck className="size-3.5" strokeWidth={1.7} />
            </span>
            Accès protégé par Supabase Auth
          </div>
        </div>
      </aside>

      {/* Formulaire ----------------------------------------------------- */}
      <main className="flex min-h-dvh items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <SiteLogo
              clubName={settings.club_name}
              tagline={settings.tagline}
              logoUrl={settings.logo_url}
            />
          </div>

          <p className="eyebrow">Espace administrateur</p>
          <h1 className="mt-2 font-display text-[2.6rem] leading-[1.02] text-ink-950">
            Connexion
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-500">
            Réservé aux responsables du club. Les membres n’ont pas besoin de
            compte pour consulter la bibliothèque.
          </p>

          {!isSupabaseConfigured ? (
            <div className="mt-6 rounded-xl border border-gold-500/30 bg-gold-100/60 p-4 text-[12px] leading-relaxed text-gold-800">
              <p className="flex items-center gap-2 font-semibold">
                <Info className="size-3.5" strokeWidth={1.9} />
                Mode démonstration
              </p>
              <p className="mt-1.5 text-gold-800/80">
                Supabase n’est pas configuré : la connexion est désactivée et
                les données affichées sont fictives. Renseignez les variables
                d’environnement puis exécutez les migrations pour activer
                l’administration.
              </p>
            </div>
          ) : null}

          {session ? (
            <div className="mt-6 rounded-xl border border-navy-700/15 bg-navy-50 p-4 text-[12px] leading-relaxed text-navy-800">
              <p className="font-semibold">Compte sans privilège administrateur</p>
              <p className="mt-1.5 text-navy-800/75">
                Vous êtes connecté avec {session.user.email ?? "ce compte"}, mais
                il ne possède pas le rôle « admin ». Attribuez ce rôle dans
                Supabase, ou déconnectez-vous pour essayer un autre compte.
              </p>
              <form action={adminSignOutAction} className="mt-3">
                <button
                  type="submit"
                  className="rounded-lg border border-navy-700/25 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-800 transition-colors hover:bg-navy-100"
                >
                  Se déconnecter
                </button>
              </form>
            </div>
          ) : null}

          <div className="mt-7">
            <LoginForm next={next} />
          </div>

          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500 transition-colors hover:text-navy-800"
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.7} />
            Retour au site public
          </Link>
        </div>
      </main>
    </div>
  );
}
