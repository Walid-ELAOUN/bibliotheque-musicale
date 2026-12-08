import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  Music2,
  Plus,
  QrCode,
  Users,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ArtistAvatar } from "@/components/admin/artist-avatar";
import { StatCard } from "@/components/admin/stat-card";
import { buttonClasses } from "@/components/ui/button";
import { getAdminDashboard } from "@/lib/admin-data";
import { formatDate, formatViews, pluralize } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tableau de bord",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const { stats, recentSongs, recentArtists, topSongs } =
    await getAdminDashboard();

  const averageViews =
    stats.songs_count > 0 ? Math.round(stats.views_total / stats.songs_count) : 0;

  return (
    <>
      <AdminPageHeader
        eyebrow="Vue d’ensemble"
        title="Tableau de bord"
        description="Un coup d’œil sur la bibliothèque du club et les dernières publications."
        actions={
          <>
            <Link href="/admin/chansons/nouvelle" className={buttonClasses("primary", "md")}>
              <Plus className="size-4" strokeWidth={1.9} />
              Ajouter une chanson
            </Link>
            <Link href="/admin/artistes/nouveau" className={buttonClasses("secondary", "md")}>
              <Users className="size-4" strokeWidth={1.8} />
              Ajouter un artiste
            </Link>
          </>
        }
      />

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Artistes"
          value={stats.artists_count.toLocaleString("fr-FR")}
          hint="Voix présentes dans la bibliothèque"
          icon={<Users className="size-[18px]" strokeWidth={1.7} />}
          accent="navy"
        />
        <StatCard
          label="Chansons"
          value={stats.songs_count.toLocaleString("fr-FR")}
          hint={`${pluralize(stats.songs_count, "partition", "partitions")} disponibles`}
          icon={<Music2 className="size-[18px]" strokeWidth={1.7} />}
          accent="gold"
        />
        <StatCard
          label="Consultations"
          value={formatViews(stats.views_total)}
          hint={`≈ ${formatViews(averageViews)} par chanson`}
          icon={<Eye className="size-[18px]" strokeWidth={1.7} />}
          accent="ink"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        <section className="overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-card">
          <header className="flex items-center justify-between gap-3 border-b border-ink-900/8 px-5 py-4">
            <div>
              <h2 className="font-display text-xl text-ink-950">Dernières chansons</h2>
              <p className="mt-0.5 text-[11px] text-ink-400">
                Les six ajouts les plus récents
              </p>
            </div>
            <Link
              href="/admin/chansons"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-700 transition-colors hover:text-navy-900"
            >
              Tout voir
              <ArrowRight className="size-3" strokeWidth={1.9} />
            </Link>
          </header>

          {recentSongs.length === 0 ? (
            <div className="px-5 py-10 text-center text-[13px] text-ink-500">
              Aucune chanson pour le moment.
            </div>
          ) : (
            <ul className="divide-y divide-ink-900/6">
              {recentSongs.map((song) => (
                <li key={song.id}>
                  <Link
                    href={`/admin/chansons/${song.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-cream-100/60"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-cream-200/80 text-ink-500">
                      <Music2 className="size-4" strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-ink-900">
                        {song.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-ink-400">
                        {song.artist?.name ?? "Artiste inconnu"} ·{" "}
                        {formatDate(song.created_at)}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-[11px] tabular-nums text-ink-400">
                      <Eye className="size-3" strokeWidth={1.8} />
                      {formatViews(song.views_count)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-card">
            <header className="flex items-center justify-between gap-3 border-b border-ink-900/8 px-5 py-4">
              <h2 className="font-display text-xl text-ink-950">Derniers artistes</h2>
              <Link
                href="/admin/artistes"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-700 transition-colors hover:text-navy-900"
              >
                Gérer
              </Link>
            </header>

            {recentArtists.length === 0 ? (
              <div className="px-5 py-8 text-center text-[13px] text-ink-500">
                Aucun artiste pour le moment.
              </div>
            ) : (
              <ul className="divide-y divide-ink-900/6">
                {recentArtists.map((artist) => (
                  <li key={artist.id}>
                    <Link
                      href={`/admin/artistes/${artist.id}`}
                      className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-cream-100/60"
                    >
                      <ArtistAvatar name={artist.name} src={artist.image_url} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink-900">
                          {artist.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-ink-400">
                          {pluralize(artist.song_count, "chanson")}
                        </span>
                      </span>
                      <ArrowRight className="size-3.5 shrink-0 text-ink-300" strokeWidth={1.8} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-gold-500/25 bg-gradient-to-br from-cream-50 via-cream-100 to-cream-200/60 shadow-card">
            <div className="flex items-start gap-3 px-5 py-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold-500/35 bg-cream-50 text-gold-700">
                <QrCode className="size-[18px]" strokeWidth={1.6} />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-xl leading-tight text-ink-950">
                  Le QR Code du club
                </h2>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
                  Affichez ou imprimez le QR Code : il pointe vers la
                  bibliothèque, sans compte pour les membres.
                </p>
                <Link
                  href="/admin/qr"
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-700 transition-colors hover:text-navy-900"
                >
                  Ouvrir l’atelier QR
                  <ArrowRight className="size-3" strokeWidth={1.9} />
                </Link>
              </div>
            </div>
          </section>

          {topSongs.length > 0 ? (
            <section className="overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-card">
              <header className="border-b border-ink-900/8 px-5 py-4">
                <h2 className="font-display text-xl text-ink-950">Les plus consultées</h2>
              </header>
              <ol className="divide-y divide-ink-900/6">
                {topSongs.map((song, index) => (
                  <li key={song.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="w-5 shrink-0 font-display text-[15px] tabular-nums text-gold-700">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-ink-900">
                        {song.title}
                      </span>
                      <span className="block truncate text-[10px] text-ink-400">
                        {song.artist?.name ?? "Artiste inconnu"}
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] tabular-nums text-ink-400">
                      {formatViews(song.views_count)}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
