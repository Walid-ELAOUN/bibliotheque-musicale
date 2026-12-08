import Link from "next/link";
import { ArrowUpRight, QrCode } from "lucide-react";
import { SiteLogo } from "@/components/site-logo";
import type { Settings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="no-print relative mt-20 overflow-hidden bg-ink-950 text-cream-200">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold-500/5 blur-3xl" />

      <div className="container-page py-14 sm:py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <SiteLogo
              clubName={settings.club_name}
              tagline={settings.tagline}
              logoUrl={settings.logo_url}
              tone="cream"
            />
            <p className="mt-5 text-[13px] leading-relaxed text-cream-200/65">
              {settings.site_description ||
                "La bibliothèque musicale du club : les artistes, leurs chansons et les paroles à feuilleter, simplement, depuis votre téléphone."}
            </p>
            <p className="mt-6 font-arabic text-sm text-gold-400/70" dir="rtl">
              الموسيقى تجمعنا
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-400/80">
              Explorer
            </p>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              <li>
                <Link className="text-cream-200/70 transition-colors hover:text-cream-50" href="/">
                  Accueil
                </Link>
              </li>
              <li>
                <Link className="text-cream-200/70 transition-colors hover:text-cream-50" href="/artistes">
                  Tous les artistes
                </Link>
              </li>
              <li>
                <Link className="text-cream-200/70 transition-colors hover:text-cream-50" href="/recherche">
                  Rechercher une chanson
                </Link>
              </li>
              <li>
                <Link className="text-cream-200/70 transition-colors hover:text-cream-50" href="/favoris">
                  Mes favoris
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-400/80">
              Le club
            </p>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              <li>
                <Link className="inline-flex items-center gap-1.5 text-cream-200/70 transition-colors hover:text-cream-50" href="/qr">
                  <QrCode className="size-3.5" strokeWidth={1.6} />
                  QR Code du club
                </Link>
              </li>
              <li>
                <Link
                  className="inline-flex items-center gap-1.5 text-cream-200/70 transition-colors hover:text-cream-50"
                  href="/admin/login"
                >
                  Espace administrateur
                  <ArrowUpRight className="size-3" strokeWidth={1.6} />
                </Link>
              </li>
            </ul>
            <p className="mt-5 text-[11px] leading-relaxed text-cream-200/65">
              Accès réservé à l’administration du club. Les membres n’ont pas
              besoin de créer un compte.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream-50/10 pt-6 text-[11px] text-cream-200/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()}. Tous droits réservés.
          </p>
          <p className="flex items-center gap-2">
            <span className="size-1 rounded-full bg-gold-500/60" />
            Bibliothèque musicale du club
          </p>
        </div>
      </div>
    </footer>
  );
}
