import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plus, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SongForm } from "@/components/admin/song-form";
import { EmptyState } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { getArtistOptions } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nouvelle chanson",
  robots: { index: false, follow: false },
};

export default async function NewSongPage({
  searchParams,
}: {
  searchParams: Promise<{ artist?: string }>;
}) {
  const [artists, params] = await Promise.all([getArtistOptions(), searchParams]);
  const defaultArtistId = artists.some((artist) => artist.id === params.artist)
    ? params.artist
    : undefined;

  return (
    <>
      <AdminPageHeader
        eyebrow="Chansons"
        title="Ajouter une chanson"
        description="Choisissez l’artiste, indiquez le titre puis importez le PDF des paroles. Vous pouvez enchaîner plusieurs ajouts sans quitter la page."
        actions={
          <Link href="/admin/chansons" className={buttonClasses("secondary", "md")}>
            <ArrowLeft className="size-4" strokeWidth={1.8} />
            Retour à la liste
          </Link>
        }
      />

      <div className="mt-6">
        {artists.length === 0 ? (
          <EmptyState
            icon={<Users className="size-5" strokeWidth={1.6} />}
            title="Un artiste est nécessaire"
            description="Les chansons sont toujours rattachées à un artiste. Créez d’abord le premier artiste du club."
            action={
              <Link href="/admin/artistes/nouveau" className={buttonClasses("primary", "md")}>
                <Plus className="size-4" strokeWidth={1.9} />
                Ajouter un artiste
              </Link>
            }
          />
        ) : (
          <SongForm artists={artists} defaultArtistId={defaultArtistId} />
        )}
      </div>
    </>
  );
}
