import Link from "next/link";
import { Search } from "lucide-react";
import { FavoritesNavLink } from "@/components/public/favorites-nav-link";
import { SiteLogo } from "@/components/site-logo";
import type { Settings } from "@/lib/types";

const NAV = [
  { href: "/", label: "Accueil" },
  { href: "/artistes", label: "Artistes" },
  { href: "/recherche", label: "Recherche" },
];

export function SiteHeader({ settings }: { settings: Settings }) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-ink-900/8 bg-cream-50/88 backdrop-blur-xl supports-[backdrop-filter]:bg-cream-50/78">
      <div className="container-page flex h-[70px] items-center justify-between gap-4">
        <SiteLogo
          clubName={settings.club_name}
          tagline={settings.tagline}
          logoUrl={settings.logo_url}
        />

        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium tracking-[0.01em] text-ink-600 transition-colors hover:text-navy-800"
            >
              {item.label}
            </Link>
          ))}
          <FavoritesNavLink
            variant="text"
            className="flex items-center text-[13px] font-medium text-ink-600 transition-colors hover:text-navy-800"
          />
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <Link
            href="/recherche"
            aria-label="Rechercher"
            className="flex size-10 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-ink-900/5 hover:text-ink-950"
          >
            <Search className="size-[19px]" strokeWidth={1.6} />
          </Link>
          <FavoritesNavLink />
        </div>
      </div>
    </header>
  );
}
