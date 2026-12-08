import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Music2 } from "lucide-react";
import { ArtistImage } from "@/components/public/artist-image";
import { ArtistSongs } from "@/components/public/artist-songs";
import { EmptyState } from "@/components/ui/badge";
import { getArtistPage } from "@/lib/data";
import { pluralize } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArtistPage(slug);
  if (!data) return { title: "Artiste introuvable" };

  const description =
    data.artist.description ??
    `Découvrez les ${data.artist.song_count} chansons de ${data.artist.name} et consultez leurs paroles.`;

  return {
    title: data.artist.name,
    description,
    alternates: { canonical: `/artistes/${data.artist.slug}` },
    openGraph: {
      title: data.artist.name,
      description,
      type: "profile",
      url: `/artistes/${data.artist.slug}`,
      images: data.artist.image_url ? [data.artist.image_url] : undefined,
    },
  };
}

export default async function ArtistPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getArtistPage(slug);
  if (!data) notFound();

  const { artist, songs } = data;

  return (
    <div className="container-page py-8 sm:py-12">
      <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-2 text-[11px] text-ink-400">
        <Link href="/" className="transition-colors hover:text-navy-800">
          Accueil
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/artistes" className="transition-colors hover:text-navy-800">
          Artistes
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink-600">{artist.name}</span>
      </nav>

      <section className="mt-7 grid gap-8 md:grid-cols-[minmax(0,290px)_1fr] md:items-start md:gap-12">
        <div className="mx-auto w-full max-w-[250px] animate-rise md:mx-0 md:max-w-none">
          <div className="overflow-hidden rounded-[1.6rem] border border-ink-900/10 shadow-card">
            <ArtistImage
              name={artist.name}
              src={artist.image_url}
              priority
              sizes="(max-width: 768px) 250px, 290px"
              className="aspect-[4/5]"
            />
          </div>
        </div>

        <div className="animate-rise" style={{ animationDelay: "80ms" }}>
          <p className="eyebrow">Artiste</p>
          <h1 className="mt-3 font-display text-[clamp(2.6rem,7vw,5rem)] leading-[0.92] tracking-[-0.03em] text-ink-950">
            {artist.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-gold-100/60 px-3 py-1.5 text-gold-800">
              <FileText className="size-3.5" strokeWidth={1.7} />
              {pluralize(artist.song_count, "chanson disponible", "chansons disponibles")}
            </span>
            <span className="h-px w-8 bg-gold-500/40" />
            <span>Paroles en ligne</span>
          </div>

          {artist.description ? (
            <p className="mt-6 max-w-2xl text-[14px] leading-[1.8] text-ink-600 sm:text-[15px]">
              {artist.description}
            </p>
          ) : (
            <p className="mt-6 max-w-2xl text-[14px] leading-relaxed text-ink-400">
              La bibliothèque de {artist.name} est disponible ci-dessous.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/artistes"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-900/15 bg-cream-50 px-4 text-[13px] font-medium text-ink-700 transition-colors hover:border-gold-500/50 hover:text-ink-950"
            >
              <ArrowLeft className="size-4" strokeWidth={1.7} />
              Tous les artistes
            </Link>
            <Link
              href="/"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400 transition-colors hover:text-navy-800"
            >
              Accueil
            </Link>
          </div>
        </div>
      </section>

      <div className="my-10 h-px bg-gradient-to-r from-gold-500/30 via-ink-900/8 to-transparent sm:my-12" />

      <section aria-labelledby="chansons-titre">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Le répertoire</p>
            <h2
              id="chansons-titre"
              className="mt-2 font-display text-[2rem] leading-tight text-ink-950 sm:text-[2.5rem]"
            >
              Les chansons
            </h2>
          </div>
          <span className="hidden font-arabic text-lg text-gold-700/60 sm:block" dir="rtl" lang="ar">
            أغاني
          </span>
        </div>

        <div className="mt-6">
          {songs.length > 0 ? (
            <ArtistSongs songs={songs} artistName={artist.name} />
          ) : (
            <EmptyState
              icon={<Music2 className="size-5" strokeWidth={1.6} />}
              title="Aucune chanson pour le moment"
              description={`Le répertoire de ${artist.name} sera enrichi prochainement. Revenez bientôt pour découvrir les paroles.`}
            />
          )}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "MusicGroup",
            name: artist.name,
            description: artist.description ?? undefined,
            url: `/artistes/${artist.slug}`,
            image: artist.image_url ?? undefined,
          }),
        }}
      />
    </div>
  );
}
