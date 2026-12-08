import type { Metadata } from "next";
import Link from "next/link";
import { Music2, Pencil, Plus, Search, Users } from "lucide-react";
import { deleteArtistAction } from "@/app/admin/actions/artists";
import { ArtistAvatar } from "@/components/admin/artist-avatar";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Badge, EmptyState } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { getAdminArtists } from "@/lib/admin-data";
import { pluralize } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artistes",
  robots: { index: false, follow: false },
};

export default async function AdminArtistsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [artists, params] = await Promise.all([getAdminArtists(), searchParams]);
  const q = (params.q ?? "").trim();
  const needle = q.toLocaleLowerCase("fr");

  const filtered = needle
    ? artists.filter(
        (artist) =>
          artist.name.toLocaleLowerCase("fr").includes(needle) ||
          (artist.description ?? "").toLocaleLowerCase("fr").includes(needle),
      )
    : artists;

  return (
    <>
      <AdminPageHeader
        eyebrow="Bibliothèque"
        title="Artistes"
        description="Ajoutez, modifiez ou retirez les voix du répertoire du club. Chaque artiste possède une page publique automatique."
        actions={
          <Link href="/admin/artistes/nouveau" className={buttonClasses("primary", "md")}>
            <Plus className="size-4" strokeWidth={1.9} />
            Ajouter un artiste
          </Link>
        }
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form method="GET" className="flex w-full max-w-md items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400"
              strokeWidth={1.7}
            />
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Rechercher un artiste…"
              className="pl-9"
              aria-label="Rechercher un artiste"
            />
          </div>
          <button type="submit" className={buttonClasses("secondary", "md")}>
            Rechercher
          </button>
          {q ? (
            <Link
              href="/admin/artistes"
              className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400 transition-colors hover:text-navy-800"
            >
              Effacer
            </Link>
          ) : null}
        </form>

        <p className="text-[11px] uppercase tracking-[0.16em] text-ink-400">
          {pluralize(filtered.length, "artiste")} ·{" "}
          {pluralize(
            filtered.reduce((sum, artist) => sum + artist.song_count, 0),
            "chanson",
          )}
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={<Users className="size-5" strokeWidth={1.6} />}
          title={q ? "Aucun artiste trouvé" : "La bibliothèque est vide"}
          description={
            q
              ? "Essayez un autre nom ou effacez la recherche."
              : "Commencez par ajouter un artiste : ses chansons pourront ensuite être importées."
          }
          action={
            q ? (
              <Link href="/admin/artistes" className={buttonClasses("secondary", "md")}>
                Effacer la recherche
              </Link>
            ) : (
              <Link href="/admin/artistes/nouveau" className={buttonClasses("primary", "md")}>
                <Plus className="size-4" strokeWidth={1.9} />
                Ajouter le premier artiste
              </Link>
            )
          }
        />
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-card">
          <div className="hidden grid-cols-[minmax(0,1.6fr)_120px_90px_150px] items-center gap-4 border-b border-ink-900/8 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400 md:grid">
            <span>Artiste</span>
            <span>Chansons</span>
            <span>Ordre</span>
            <span className="text-right">Actions</span>
          </div>

          <ul className="divide-y divide-ink-900/6">
            {filtered.map((artist) => (
              <li
                key={artist.id}
                className="grid grid-cols-1 gap-3 px-4 py-4 transition-colors hover:bg-cream-100/40 md:grid-cols-[minmax(0,1.6fr)_120px_90px_150px] md:items-center md:gap-4 md:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ArtistAvatar name={artist.name} src={artist.image_url} className="size-11" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-ink-900">
                      {artist.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-400">
                      /artistes/{artist.slug}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 md:block">
                  <span className="md:hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                    Chansons
                  </span>
                  <Badge variant={artist.song_count > 0 ? "gold" : "neutral"}>
                    <Music2 className="size-3" strokeWidth={1.8} />
                    {artist.song_count}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 md:block">
                  <span className="md:hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                    Ordre
                  </span>
                  <span className="text-[12px] tabular-nums text-ink-600">
                    {artist.display_order}
                  </span>
                </div>

                <div className="flex items-center gap-1 md:justify-end">
                  <Link
                    href={`/admin/artistes/${artist.id}`}
                    className={buttonClasses("ghost", "sm", "text-ink-600 hover:text-ink-950")}
                  >
                    <Pencil className="size-3.5" strokeWidth={1.8} />
                    Modifier
                  </Link>
                  <ConfirmDelete
                    action={deleteArtistAction.bind(null, artist.id)}
                    title="Supprimer cet artiste ?"
                    description={
                      artist.song_count > 0
                        ? `« ${artist.name} » et ses ${pluralize(artist.song_count, "chanson")} seront définitivement supprimés, ainsi que les fichiers PDF et l’image associés.`
                        : `« ${artist.name} » sera définitivement supprimé, ainsi que son image si elle existe.`
                    }
                    successMessage="Artiste supprimé."
                    compact
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
