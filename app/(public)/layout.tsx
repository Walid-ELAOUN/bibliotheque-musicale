import { FavoritesProvider } from "@/components/public/favorites-provider";
import { DemoBanner } from "@/components/public/demo-banner";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getSettings } from "@/lib/data";
import { demoMode } from "@/lib/data";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();

  return (
    <FavoritesProvider>
      <div className="flex min-h-dvh flex-col">
        {demoMode ? <DemoBanner /> : null}
        <SiteHeader settings={settings} />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
      </div>
    </FavoritesProvider>
  );
}
