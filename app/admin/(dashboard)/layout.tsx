import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/auth";
import { getAdminSettings } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPage();

  if (session.profile?.role !== "admin") {
    return <AdminAccessDenied email={session.user.email} />;
  }

  const settings = await getAdminSettings();

  return (
    <AdminShell
      clubName={settings.club_name}
      tagline={settings.tagline}
      logoUrl={settings.logo_url}
      email={session.user.email}
    >
      {children}
    </AdminShell>
  );
}
