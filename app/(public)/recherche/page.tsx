import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { ArtistCard } from "@/components/public/artist-card";
import { SearchForm } from "@/components/public/search-form";
import { SongRow } from "@/components/public/song-row";
import { EmptyState } from "@/components/ui/badge";
import { getArtists, searchLibrary } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recherche",
  description:
    "Recherchez un artiste ou une chanson dans la bibliothèque musicale du club.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/recherche" },
};

type PageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").trim().slice(0, 80);

  const [results, artists] = await Promise.all([
    query ? searchLibrary(query) : Promise.resolve({ artists: [], songs: [] }),
    query ? Promise.resolve([]) : getArtists(),
  ]);

  const total = results.artists.length + results.songs.length;

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Trouver une chanson</p>
        <h1 className="mt-3 font-display text-[clamp(2.4rem,7vw,4.2rem)] leading-[0.95] text-ink-950">
          Recherche
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          Un artiste, un titre… la bibliothèque du club en quelques lettres.
        </p>
        <div className="mt-7">
          <SearchForm initialValue={query} autoFocus={!query} />
        </div>
      </div>

      {query ? (
        <div className="mt-12">
          <div className="hairline" />
          <div className="mt-7 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl text-ink-950 sm:text-3xl">
              Résultats pour <span className="italic text-navy-800">« {query} »</span>
            </h2>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-ink-400">
              {total} {total > 1 ? "résultats" : "résultat"}
            </p>
          </div>

          {total === 0 ? (
            <EmptyState
              className="mt-8"
              icon={<SearchX className="size-5" strokeWidth={1.6} />}
              title="Aucun résultat"
              description="Vérifiez l’orthographe ou essayez avec un nom d’artiste. Vous pouvez aussi parcourir tous les artistes de la bibliothèque."
              action={
                <Link
                  href="/artistes"
                  className="inline-flex h-10 items-center rounded-xl bg-navy-800 px-5 text-[13px] font-medium text-cream-50 transition-colors hover:bg-navy-900"
                >
                  Parcourir les artistes
                </Link>
              }
            />
          ) : (
            <div className="mt-8 space-y-12">
              {results.artists.length > 0 ? (
                <section aria-labelledby="resultats-artistes">
                  <h3
                    id="resultats-artistes"
                    className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-700"
                  >
                    Artistes · {results.artists.length}
                  </h3>
                  <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
                    {results.artists.map((artist, index) => (
                      <ArtistCard key={artist.id} artist={artist} index={index} />
                    ))}
                  </div>
                </section>
              ) : null}

              {results.songs.length > 0 ? (
                <section aria-labelledby="resultats-chansons">
                  <h3
                    id="resultats-chansons"
                    className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-700"
                  >
                    Chansons · {results.songs.length}
                  </h3>
                  <div className="mt-4 divide-y divide-ink-900/6">
                    {results.songs.map((song) => (
                      <SongRow key={song.id} song={song} showArtist />
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-14">
          <div className="hairline" />
          <div className="mt-10 rounded-[1.5rem] border border-ink-900/10 bg-cream-50/55 px-6 py-9 sm:px-10">
            <p className="eyebrow">Parcourir</p>
            <h2 className="mt-2 font-display text-2xl text-ink-950 sm:text-3xl">
              Les artistes du club
            </h2>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {artists.map((artist) => (
                <Link
                  key={artist.id}
                  href={`/artistes/${artist.slug}`}
                  className="rounded-full border border-ink-900/12 bg-cream-50 px-4 py-2 text-[12px] font-medium text-ink-700 transition-colors hover:border-gold-500/50 hover:bg-gold-100/50 hover:text-ink-950"
                >
                  {artist.name}
                  <span className="ml-2 text-[10px] text-ink-400">
                    {artist.song_count}
                  </span>
                </Link>
              ))}
            </div>
            <p className="mt-7 text-sm leading-relaxed text-ink-500">
              Vous cherchez une chanson précise ? Utilisez la barre de recherche
              ci-dessus : artistes et titres sont interrogés simultanément.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
