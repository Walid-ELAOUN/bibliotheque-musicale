import type { Metadata } from "next";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { buttonClasses } from "@/components/ui/button";
import { getAdminSettings } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paramètres",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const settings = await getAdminSettings();

  return (
    <>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Paramètres du club"
        description="Personnalisez l’identité de la bibliothèque et l’adresse utilisée pour le QR Code. Aucun redéploiement n’est nécessaire."
        actions={
          <Link href="/admin/qr" className={buttonClasses("secondary", "md")}>
            <QrCode className="size-4" strokeWidth={1.8} />
            Atelier QR Code
          </Link>
        }
      />

      <div className="mt-6">
        <SettingsForm settings={settings} />
      </div>
    </>
  );
}
