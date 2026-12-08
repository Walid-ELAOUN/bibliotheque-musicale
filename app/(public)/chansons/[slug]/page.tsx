import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Eye, FileText, FlaskConical } from "lucide-react";
import { ArtistImage } from "@/components/public/artist-image";
import { FavoriteButton } from "@/components/public/favorite-button";
import { PdfViewer } from "@/components/public/pdf-viewer";
import { SongRow } from "@/components/public/song-row";
import { ViewTracker } from "@/components/public/view-tracker";
import { Badge } from "@/components/ui/badge";
import {
  demoMode,
  getOtherSongs,
  getSongPage,
  pdfUrlForSong,
} from "@/lib/data";
import { formatDate, formatViews } from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const song = await getSongPage(slug);
  if (!song) return { title: "Chanson introuvable" };

  const description = `Consultez les paroles de « ${song.title} »${
    song.artist ? ` par ${song.artist.name}` : ""
  }, directement dans le lecteur PDF du club.`;

  return {
    title: song.artist ? `${song.title} — ${song.artist.name}` : song.title,
    description,
    alternates: { canonical: `/chansons/${song.slug}` },
    openGraph: {
      title: `${song.title}${song.artist ? ` — ${song.artist.name}` : ""}`,
      description,
      type: "article",
      url: `/chansons/${song.slug}`,
    },
  };
}

export default async function SongPage({ params }: PageProps) {
  const { slug } = await params;
  const song = await getSongPage(slug);
  if (!song) notFound();

  const [otherSongs] = await Promise.all([
    song.artist
      ? getOtherSongs(song.artist.id, song.id, 4)
      : Promise.resolve([]),
  ]);

  const pdfSrc = pdfUrlForSong(song);
  const isDemoPdf = song.pdf_path.startsWith("/demo/");

  return (
    <div className="container-page py-7 sm:py-10">
      <ViewTracker songId={song.id} enabled={!demoMode} />

      <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-2 text-[11px] text-ink-400">
        <Link href="/" className="transition-colors hover:text-navy-800">
          Accueil
        </Link>
        <span aria-hidden="true">/</span>
        {song.artist ? (
          <>
            <Link
              href={`/artistes/${song.artist.slug}`}
              className="max-w-[140px] truncate transition-colors hover:text-navy-800 sm:max-w-none"
            >
              {song.artist.name}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        ) : null}
        <span className="truncate text-ink-600">{song.title}</span>
      </nav>

      <header className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {song.artist ? (
            <Link
              href={`/artistes/${song.artist.slug}`}
              className="group inline-flex items-center gap-2.5"
            >
              <span className="relative size-8 overflow-hidden rounded-full border border-gold-500/30 bg-cream-200">
                <ArtistImage
                  name={song.artist.name}
                  src={song.artist.image_url}
                  sizes="32px"
                  className="size-full"
                />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500 transition-colors group-hover:text-navy-800">
                {song.artist.name}
              </span>
            </Link>
          ) : (
            <p className="eyebrow">Chanson</p>
          )}

          <h1 className="mt-3 font-display text-[clamp(2.6rem,7.5vw,4.8rem)] leading-[0.94] tracking-[-0.03em] text-ink-950">
            {song.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Badge variant="navy">
              <FileText className="size-3" strokeWidth={1.8} />
              Paroles PDF
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-400">
              <Eye className="size-3.5" strokeWidth={1.6} />
              {formatViews(song.views_count)} consultations
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-400">
              <CalendarDays className="size-3.5" strokeWidth={1.6} />
              {formatDate(song.created_at)}
            </span>
          </div>
        </div>

        <div className="shrink-0">
          <FavoriteButton
            withLabel
            song={{
              id: song.id,
              title: song.title,
              slug: song.slug,
              artistName: song.artist?.name ?? "Artiste",
              artistSlug: song.artist?.slug ?? "",
            }}
          />
        </div>
      </header>

      {isDemoPdf ? (
        <div className="mt-7 flex items-start gap-3 rounded-xl border border-gold-500/30 bg-gold-100/60 px-4 py-3 text-[12px] leading-relaxed text-gold-800">
          <FlaskConical className="mt-0.5 size-4 shrink-0" strokeWidth={1.7} />
          <p>
            <strong className="font-semibold">Document de démonstration.</strong>{" "}
            Ce PDF ne contient aucune parole réelle. Il sert uniquement à
            présenter le lecteur intégré. L’administrateur importe ensuite ses
            propres fichiers depuis le tableau de bord.
          </p>
        </div>
      ) : null}

      <section className="mt-6" aria-label="Lecteur de paroles">
        <PdfViewer src={pdfSrc} title={song.title} downloadUrl={pdfSrc} />
      </section>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-ink-900/8 pt-6">
        <div className="flex flex-wrap items-center gap-3">
          {song.artist ? (
            <Link
              href={`/artistes/${song.artist.slug}`}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-900/15 bg-cream-50 px-4 text-[13px] font-medium text-ink-700 transition-colors hover:border-gold-500/50 hover:text-ink-950"
            >
              <ArrowLeft className="size-4" strokeWidth={1.7} />
              Retour à {song.artist.name}
            </Link>
          ) : null}
          <Link
            href="/artistes"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400 transition-colors hover:text-navy-800"
          >
            Tous les artistes
          </Link>
        </div>
        <p className="text-[10px] font-medium uppercase tracking-[0.13em] text-ink-400">
          Lecteur intégré · PDF.js
        </p>
      </div>

      {otherSongs.length > 0 && song.artist ? (
        <section className="mt-12" aria-labelledby="autres-chansons">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">À découvrir</p>
              <h2
                id="autres-chansons"
                className="mt-2 font-display text-2xl text-ink-950 sm:text-3xl"
              >
                Autres chansons de {song.artist.name}
              </h2>
            </div>
            <Link
              href={`/artistes/${song.artist.slug}`}
              className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 transition-colors hover:text-navy-800"
            >
              Voir tout
            </Link>
          </div>
          <div className="mt-4 divide-y divide-ink-900/6">
            {otherSongs.map((other) => (
              <SongRow key={other.id} song={other} showArtist />
            ))}
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "MusicRecording",
            name: song.title,
            byArtist: song.artist
              ? { "@type": "MusicGroup", name: song.artist.name }
              : undefined,
            datePublished: song.created_at,
            inLanguage: "ar",
          }),
        }}
      />
    </div>
  );
}
