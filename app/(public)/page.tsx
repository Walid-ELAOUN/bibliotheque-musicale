import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpenText, Music2, QrCode } from "lucide-react";
import { ArtistCard } from "@/components/public/artist-card";
import { SearchForm } from "@/components/public/search-form";
import { SectionHeading } from "@/components/public/section-heading";
import { SongRow } from "@/components/public/song-row";
import { EmptyState } from "@/components/ui/badge";
import { getHomeData, getSettings } from "@/lib/data";
import { buttonClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [settings, { artists, recentSongs, popularSongs }] = await Promise.all([
    getSettings(),
    getHomeData(),
  ]);

  const totalSongs = artists.reduce((sum, artist) => sum + artist.song_count, 0);
  const displayedArtists = artists.slice(0, 10);

  return (
    <>
      {/* Héro ------------------------------------------------------------- */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex justify-center"
        >
          <div className="absolute -top-40 h-[34rem] w-[52rem] rounded-b-[50%] border border-gold-500/15" />
          <div className="absolute -top-28 h-[27rem] w-[39rem] rounded-b-[50%] border border-gold-500/10" />
          <div className="absolute left-1/2 top-8 size-2 -translate-x-1/2 rotate-45 border border-gold-500/40" />
        </div>

        <div className="container-page relative pb-14 pt-14 text-center sm:pb-20 sm:pt-20">
          <div className="animate-rise mx-auto flex size-20 items-center justify-center sm:size-24">
            <Image
              src={settings.logo_url || "/branding/logo-rastoumiyat-noir.png"}
              alt="Logo"
              width={96}
              height={96}
              priority
              className="size-full object-contain"
            />
          </div>

          <p
            className="animate-rise mt-5 font-arabic text-[17px] leading-none text-gold-700"
            dir="rtl"
            lang="ar"
            style={{ animationDelay: "40ms" }}
          >
            مكتبة الأغاني
          </p>

          <h1
            className="mx-auto mt-5 max-w-4xl animate-rise font-display text-[clamp(3rem,9vw,6.5rem)] font-medium leading-[0.88] tracking-[-0.035em] text-ink-950"
            style={{ animationDelay: "120ms" }}
          >
            Bibliothèque{" "}
            <span className="italic text-navy-800">musicale</span>
          </h1>

          <p
            className="mx-auto mt-7 max-w-xl animate-rise text-[15px] leading-relaxed text-ink-600 sm:text-base"
            style={{ animationDelay: "180ms" }}
          >
            Retrouvez vos artistes et leurs chansons préférées. Les paroles
            s’ouvrent directement, sans téléchargement, pour chanter ensemble.
          </p>

          <div
            className="mx-auto mt-9 w-full max-w-xl animate-rise"
            style={{ animationDelay: "240ms" }}
          >
            <SearchForm />
          </div>

          <div
            className="mt-9 flex animate-rise flex-wrap items-center justify-center gap-y-4 divide-ink-900/10 text-center text-[11px] uppercase tracking-[0.18em] text-ink-500 sm:gap-y-0 sm:divide-x"
            style={{ animationDelay: "300ms" }}
          >
            <span className="px-5">
              <strong className="mr-2 font-display text-xl font-semibold normal-case tracking-normal text-ink-950">
                {artists.length}
              </strong>
              artistes
            </span>
            <span className="px-5">
              <strong className="mr-2 font-display text-xl font-semibold normal-case tracking-normal text-ink-950">
                {totalSongs}
              </strong>
              chansons
            </span>
            <span className="flex items-center gap-1.5 px-5">
              <BookOpenText className="size-3.5 text-gold-600" strokeWidth={1.7} />
              Consultation libre
            </span>
          </div>
        </div>

        <div className="container-page">
          <div className="hairline" />
        </div>
      </section>

      {/* Artistes --------------------------------------------------------- */}
      <section id="artistes" className="container-page py-14 sm:py-20">
        <SectionHeading
          eyebrow="La collection"
          title="Les artistes"
          description="Choisissez une voix, puis feuilletez son répertoire. Chaque chanson est disponible en lecture PDF immédiate."
          action={
            <Link
              href="/artistes"
              className="group inline-flex items-center gap-2 border-b border-gold-500/40 pb-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-700 transition-colors hover:border-navy-800 hover:text-navy-800"
            >
              Tous les artistes
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.7} />
            </Link>
          }
        />

        {displayedArtists.length > 0 ? (
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
            {displayedArtists.map((artist, index) => (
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
            className="mt-9"
            icon={<Music2 className="size-5" strokeWidth={1.6} />}
            title="La bibliothèque se prépare"
            description="Les artistes ajoutés par l’administrateur du club apparaîtront ici. Revenez très bientôt."
          />
        )}
      </section>

      {/* Nouveautés et populaires ----------------------------------------- */}
      <section className="border-y border-ink-900/8 bg-cream-50/55">
        <div className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Nouveautés"
              title="Dernières chansons"
              action={
                <Link
                  href="/recherche"
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500 transition-colors hover:text-navy-800"
                >
                  Explorer
                </Link>
              }
            />
            <div className="mt-6">
              {recentSongs.length > 0 ? (
                <div className="space-y-0.5">
                  {recentSongs.map((song) => (
                    <SongRow key={song.id} song={song} showArtist />
                  ))}
                </div>
              ) : (
                <EmptyState
                  className="py-10"
                  title="Aucune chanson pour le moment"
                  description="Les nouvelles chansons importées apparaîtront ici."
                />
              )}
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Le répertoire"
              title="Les plus consultées"
            />
            <div className="mt-6">
              {popularSongs.length > 0 ? (
                <div className="space-y-0.5">
                  {popularSongs.map((song, index) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      showArtist
                      rank={index + 1}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  className="py-10"
                  title="Pas encore de statistiques"
                  description="Les chansons les plus consultées s’afficheront ici."
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* QR --------------------------------------------------------------- */}
      <section className="container-page py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-gold-500/25 bg-gradient-to-br from-cream-50 via-cream-100 to-cream-200/70 px-6 py-10 text-center shadow-card sm:px-12 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gold-500/15"
          />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-gold-500/35 bg-cream-50 text-gold-700">
              <QrCode className="size-5" strokeWidth={1.5} />
            </span>
            <p className="eyebrow mt-5">À partager avec les membres</p>
            <h2 className="mt-2 font-display text-[2rem] leading-tight text-ink-950 sm:text-[2.5rem]">
              Un QR Code, toute la bibliothèque
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-500">
              Affichez le QR Code du club lors des répétitions. Chaque membre
              accède aux artistes et aux paroles depuis son téléphone, sans
              inscription.
            </p>
            <Link
              href="/qr"
              className={buttonClasses("secondary", "md", "mt-6")}
            >
              Voir le QR Code du club
              <ArrowRight className="size-4" strokeWidth={1.7} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
