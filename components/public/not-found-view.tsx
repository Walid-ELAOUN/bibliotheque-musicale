import Link from "next/link";
import { ArrowLeft, Music2, Users } from "lucide-react";
import { SearchForm } from "@/components/public/search-form";
import { SiteLogo } from "@/components/site-logo";
import { buttonClasses } from "@/components/ui/button";
import { getSettings } from "@/lib/data";

export async function NotFoundView() {
  const settings = await getSettings();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-14">
      <div className="w-full max-w-xl text-center">
        <SiteLogo clubName={settings.club_name} tagline={settings.tagline} logoUrl={settings.logo_url} />

        <p className="mt-6 font-arabic text-lg text-gold-700" dir="rtl" lang="ar">
          الصفحة غير موجودة
        </p>
        <h1 className="mt-4 font-display text-[clamp(3.5rem,13vw,6.5rem)] font-medium leading-[0.85] tracking-[-0.04em] text-ink-950">
          4<span className="italic text-navy-800">0</span>4
        </h1>
        <h2 className="mt-5 font-display text-2xl text-ink-900">
          Cette page s’est perdue en coulisses
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-ink-500">
          L’adresse demandée n’existe pas ou a été déplacée. Retrouvez les
          artistes et les chansons depuis l’accueil ou lancez une recherche.
        </p>

        <div className="mx-auto mt-7 max-w-md">
          <SearchForm variant="inline" />
        </div>

        <div className="mt-7 flex flex-col items-center justify-center gap-2 sm:flex-row">
          <Link href="/" className={buttonClasses("primary", "md")}>
            <ArrowLeft className="size-4" strokeWidth={1.8} />
            Retour à l’accueil
          </Link>
          <Link href="/artistes" className={buttonClasses("secondary", "md")}>
            <Users className="size-4" strokeWidth={1.8} />
            Tous les artistes
          </Link>
        </div>


      </div>
    </div>
  );
}
