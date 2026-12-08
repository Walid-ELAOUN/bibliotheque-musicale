import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ArtistForm } from "@/components/admin/artist-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { buttonClasses } from "@/components/ui/button";
import { getAdminArtist } from "@/lib/admin-data";
import { pluralize } from "@/lib/format";
import { idSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modifier un artiste",
  robots: { index: false, follow: false },
};

export default async function EditArtistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const artist = await getAdminArtist(parsedId.data);
  if (!artist) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow="Artistes"
        title={artist.name}
        description={`${pluralize(artist.song_count, "chanson")} dans la bibliothèque. Les modifications sont visibles immédiatement sur le site public.`}
        actions={
          <>
            <Link
              href={`/artistes/${artist.slug}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses("secondary", "md")}
            >
              <ExternalLink className="size-4" strokeWidth={1.8} />
              Voir la page publique
            </Link>
            <Link href="/admin/artistes" className={buttonClasses("ghost", "md")}>
              <ArrowLeft className="size-4" strokeWidth={1.8} />
              Retour
            </Link>
          </>
        }
      />

      <div className="mt-6">
        <ArtistForm artist={artist} />
      </div>
    </>
  );
}
