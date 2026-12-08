import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ArtistForm } from "@/components/admin/artist-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { buttonClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nouvel artiste",
  robots: { index: false, follow: false },
};

export default function NewArtistPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Artistes"
        title="Ajouter un artiste"
        description="Renseignez le nom, une courte description et, si vous le souhaitez, un portrait. La page publique sera créée automatiquement."
        actions={
          <Link href="/admin/artistes" className={buttonClasses("secondary", "md")}>
            <ArrowLeft className="size-4" strokeWidth={1.8} />
            Retour à la liste
          </Link>
        }
      />

      <div className="mt-6">
        <ArtistForm />
      </div>
    </>
  );
}
