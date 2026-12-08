import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { QrStudio } from "@/components/public/qr-studio";
import { getSiteUrl } from "@/lib/constants";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "QR Code du club",
  description:
    "Affiche et QR Code de la bibliothèque musicale du club, à imprimer et partager avec les membres.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/qr" },
};

export default async function QrPage() {
  const settings = await getSettings();
  const siteUrl = settings.public_url?.trim() || getSiteUrl();

  return (
    <div className="qr-page container-page py-10 sm:py-14">
      <div className="no-print">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500 transition-colors hover:text-navy-800"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.7} />
          Accueil
        </Link>
        <header className="mt-6 max-w-2xl">
          <p className="eyebrow">À imprimer et partager</p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,7vw,4.2rem)] leading-[0.95] text-ink-950">
            Le QR Code du club
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-500">
            Scannez, choisissez un artiste, ouvrez les paroles. Aucune
            inscription n’est nécessaire pour les membres.
          </p>
        </header>
      </div>

      <div className="mt-9">
        <QrStudio
          siteUrl={siteUrl}
          clubName={settings.club_name}
          tagline={settings.tagline}
        />
      </div>
    </div>
  );
}
