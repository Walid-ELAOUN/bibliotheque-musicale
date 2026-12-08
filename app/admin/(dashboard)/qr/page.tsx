import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { QrStudio } from "@/components/public/qr-studio";
import { buttonClasses } from "@/components/ui/button";
import { getAdminSettings } from "@/lib/admin-data";
import { getSiteUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "QR Code",
  robots: { index: false, follow: false },
};

export default async function AdminQrPage() {
  const settings = await getAdminSettings();
  const siteUrl = settings.public_url?.trim() || getSiteUrl();

  return (
    <>
      <div className="no-print">
        <AdminPageHeader
          eyebrow="Partage"
          title="Atelier QR Code"
          description="Générez le QR Code permanent de la bibliothèque, téléchargez l’affiche A4 haute résolution ou imprimez-la directement."
          actions={
            <Link href="/qr" target="_blank" rel="noreferrer" className={buttonClasses("secondary", "md")}>
              <ExternalLink className="size-4" strokeWidth={1.8} />
              Page publique du QR
            </Link>
          }
        />
      </div>

      <div className="mt-6">
        <QrStudio
          siteUrl={siteUrl}
          clubName={settings.club_name}
          tagline={settings.tagline}
        />
      </div>
    </>
  );
}
