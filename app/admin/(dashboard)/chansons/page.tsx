import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Music2,
  Pencil,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { deleteSongAction } from "@/app/admin/actions/songs";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Badge, EmptyState } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { getAdminSongs, getArtistOptions } from "@/lib/admin-data";
import { formatDate, formatViews, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chansons",
  robots: { index: false, follow: false },
};

function pageHref({
  q,
  artist,
  page,
}: {
  q: string;
  artist: string;
  page: number;
}): string {
  const search = new URLSearchParams();
  if (q) search.set("q", q);
  if (artist) search.set("artist", artist);
  if (page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `/admin/chansons?${query}` : "/admin/chansons";
}

export default async function AdminSongsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; artist?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const artist = (params.artist ?? "").trim();
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [result, artists] = await Promise.all([
    getAdminSongs({ q, artistId: artist, page, pageSize: 15 }),
    getArtistOptions(),
  ]);

  const hasFilters = Boolean(q || artist);

  return (
    <>
      <AdminPageHeader
        eyebrow="Bibliothèque"
        title="Chansons"
        description="Importez les paroles, associez chaque chanson à un artiste et suivez les consultations. Les fichiers PDF restent accessibles sans téléchargement."
        actions={
          artists.length > 0 ? (
            <Link href="/admin/chansons/nouvelle" className={buttonClasses("primary", "md")}>
              <Plus className="size-4" strokeWidth={1.9} />
              Ajouter une chanson
            </Link>
          ) : (
            <Link href="/admin/artistes/nouveau" className={buttonClasses("primary", "md")}>
              <Users className="size-4" strokeWidth={1.8} />
              Créer un artiste d’abord
            </Link>
          )
        }
      />

      {artists.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={<Users className="size-5" strokeWidth={1.6} />}
          title="Ajoutez un artiste avant vos chansons"
          description="Chaque chanson doit être rattachée à un artiste. Créez votre premier artiste, puis importez ses paroles."
          action={
            <Link href="/admin/artistes/nouveau" className={buttonClasses("primary", "md")}>
              <Plus className="size-4" strokeWidth={1.9} />
              Ajouter un artiste
            </Link>
          }
        />
      ) : (
        <>
          <form
            method="GET"
            className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400"
                strokeWidth={1.7}
              />
              <Input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Rechercher un titre…"
                className="pl-9"
                aria-label="Rechercher une chanson"
              />
            </div>

            <div className="w-full sm:w-56">
              <Select
                name="artist"
                defaultValue={artist}
                aria-label="Filtrer par artiste"
              >
                <option value="">Tous les artistes</option>
                {artists.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </Select>
            </div>

            <button type="submit" className={buttonClasses("secondary", "md")}>
              Filtrer
            </button>

            {hasFilters ? (
              <Link
                href="/admin/chansons"
                className="shrink-0 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400 transition-colors hover:text-navy-800"
              >
                Effacer
              </Link>
            ) : null}
          </form>

          <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-ink-400">
            {pluralize(result.total, "chanson")}
            {hasFilters ? " correspondante(s)" : " dans la bibliothèque"}
          </p>

          {result.songs.length === 0 ? (
            <EmptyState
              className="mt-4"
              icon={<Music2 className="size-5" strokeWidth={1.6} />}
              title={hasFilters ? "Aucun résultat" : "Aucune chanson pour le moment"}
              description={
                hasFilters
                  ? "Modifiez la recherche ou le filtre par artiste."
                  : "Importez le premier PDF de paroles pour commencer le répertoire."
              }
              action={
                hasFilters ? (
                  <Link href="/admin/chansons" className={buttonClasses("secondary", "md")}>
                    Effacer les filtres
                  </Link>
                ) : (
                  <Link href="/admin/chansons/nouvelle" className={buttonClasses("primary", "md")}>
                    <Plus className="size-4" strokeWidth={1.9} />
                    Ajouter une chanson
                  </Link>
                )
              }
            />
          ) : (
            <>
              <div className="mt-4 overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-card">
                <div className="hidden grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_100px_120px_140px] items-center gap-4 border-b border-ink-900/8 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400 lg:grid">
                  <span>Chanson</span>
                  <span>Artiste</span>
                  <span>Vues</span>
                  <span>Ajoutée le</span>
                  <span className="text-right">Actions</span>
                </div>

                <ul className="divide-y divide-ink-900/6">
                  {result.songs.map((song) => (
                    <li
                      key={song.id}
                      className="grid grid-cols-1 gap-3 px-4 py-4 transition-colors hover:bg-cream-100/40 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_100px_120px_140px] lg:items-center lg:gap-4 lg:px-5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink-900">
                          {song.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-ink-400">
                          {song.pdf_original_name || song.pdf_path}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 lg:block">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400 lg:hidden">
                          Artiste
                        </span>
                        <span className="truncate text-[12px] text-ink-600">
                          {song.artist?.name ?? "Artiste inconnu"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 lg:block">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400 lg:hidden">
                          Vues
                        </span>
                        <Badge variant={song.views_count > 0 ? "gold" : "neutral"}>
                          <Eye className="size-3" strokeWidth={1.8} />
                          {formatViews(song.views_count)}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 lg:block">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400 lg:hidden">
                          Ajoutée le
                        </span>
                        <span className="text-[11px] text-ink-400">
                          {formatDate(song.created_at)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 lg:justify-end">
                        <Link
                          href={`/admin/chansons/${song.id}`}
                          className={buttonClasses("ghost", "sm", "text-ink-600 hover:text-ink-950")}
                        >
                          <Pencil className="size-3.5" strokeWidth={1.8} />
                          Modifier
                        </Link>
                        <ConfirmDelete
                          action={deleteSongAction.bind(null, song.id)}
                          title="Supprimer cette chanson ?"
                          description={`« ${song.title} »${song.artist ? ` de ${song.artist.name}` : ""} sera définitivement supprimée, ainsi que son fichier PDF.`}
                          successMessage="Chanson supprimée."
                          compact
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {result.pageCount > 1 ? (
                <nav
                  aria-label="Pagination des chansons"
                  className="mt-4 flex items-center justify-between gap-3"
                >
                  <Link
                    href={pageHref({ q, artist, page: Math.max(1, result.page - 1) })}
                    aria-disabled={result.page <= 1}
                    className={cn(
                      buttonClasses("secondary", "sm"),
                      result.page <= 1 && "pointer-events-none opacity-40",
                    )}
                  >
                    <ChevronLeft className="size-3.5" strokeWidth={1.9} />
                    Précédent
                  </Link>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: result.pageCount }, (_, index) => index + 1)
                      .filter(
                        (pageNumber) =>
                          pageNumber === 1 ||
                          pageNumber === result.pageCount ||
                          Math.abs(pageNumber - result.page) <= 1,
                      )
                      .map((pageNumber, index, pages) => (
                        <span key={pageNumber} className="flex items-center gap-1.5">
                          {index > 0 && pageNumber - pages[index - 1] > 1 ? (
                            <span className="text-ink-400">…</span>
                          ) : null}
                          <Link
                            href={pageHref({ q, artist, page: pageNumber })}
                            aria-current={pageNumber === result.page ? "page" : undefined}
                            className={cn(
                              "flex size-8 items-center justify-center rounded-lg text-[12px] font-medium transition-colors",
                              pageNumber === result.page
                                ? "bg-navy-800 text-cream-50"
                                : "text-ink-500 hover:bg-ink-900/5 hover:text-ink-950",
                            )}
                          >
                            {pageNumber}
                          </Link>
                        </span>
                      ))}
                  </div>

                  <Link
                    href={pageHref({ q, artist, page: Math.min(result.pageCount, result.page + 1) })}
                    aria-disabled={result.page >= result.pageCount}
                    className={cn(
                      buttonClasses("secondary", "sm"),
                      result.page >= result.pageCount && "pointer-events-none opacity-40",
                    )}
                  >
                    Suivant
                    <ChevronRight className="size-3.5" strokeWidth={1.9} />
                  </Link>
                </nav>
              ) : null}
            </>
          )}
        </>
      )}
    </>
  );
}
