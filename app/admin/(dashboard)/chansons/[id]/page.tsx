import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SongForm } from "@/components/admin/song-form";
import { buttonClasses } from "@/components/ui/button";
import { getAdminSong, getArtistOptions } from "@/lib/admin-data";
import { pluralize } from "@/lib/format";
import { idSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modifier une chanson",
  robots: { index: false, follow: false },
};

export default async function EditSongPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const [song, artists] = await Promise.all([
    getAdminSong(parsedId.data),
    getArtistOptions(),
  ]);

  if (!song) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow="Chansons"
        title={song.title}
        description={`${song.artist?.name ?? "Artiste inconnu"} · ${pluralize(song.views_count, "consultation")} · ajoutée le ${new Date(song.created_at).toLocaleDateString("fr-FR")}.`}
        actions={
          <>
            <Link
              href={`/chansons/${song.slug}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses("secondary", "md")}
            >
              <ExternalLink className="size-4" strokeWidth={1.8} />
              Voir la page publique
            </Link>
            <Link href="/admin/chansons" className={buttonClasses("ghost", "md")}>
              <ArrowLeft className="size-4" strokeWidth={1.8} />
              Retour
            </Link>
          </>
        }
      />

      <div className="mt-6">
        <SongForm artists={artists} song={song} />
      </div>
    </>
  );
}
