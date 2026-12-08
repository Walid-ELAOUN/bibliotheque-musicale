import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Music2 } from "lucide-react";
import { ArtistCard } from "@/components/public/artist-card";
import { EmptyState } from "@/components/ui/badge";
import { getArtists } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Les artistes",
  description:
    "Découvrez tous les artistes de la bibliothèque musicale du club et parcourez leurs chansons.",
  alternates: { canonical: "/artistes" },
};

export default async function ArtistsPage() {
  const artists = await getArtists();

  return (
    <div className="container-page py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500 transition-colors hover:text-navy-800"
      >
        <ArrowLeft className="size-3.5" strokeWidth={1.7} />
        Accueil
      </Link>

      <header className="mt-7 max-w-2xl">
        <p className="eyebrow">La collection complète</p>
        <h1 className="mt-3 font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.95] text-ink-950">
          Les artistes
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-500 sm:text-[15px]">
          Toutes les voix du club réunies. Ouvrez la bibliothèque d’un artiste
          pour retrouver ses chansons et leurs paroles.
        </p>
      </header>

      <div className="mt-8 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500">
        <span className="h-px w-8 bg-gold-500/50" />
        {artists.length} {artists.length > 1 ? "artistes" : "artiste"}
      </div>

      {artists.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
          {artists.map((artist, index) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              index={index}
              priority={index < 2}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-10"
          icon={<Music2 className="size-5" strokeWidth={1.6} />}
          title="Aucun artiste pour le moment"
          description="La bibliothèque est en cours de préparation. Les artistes seront disponibles très bientôt."
        />
      )}
    </div>
  );
}
