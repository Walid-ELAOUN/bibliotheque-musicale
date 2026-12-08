"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Music2,
  QrCode,
  Settings,
  Users,
  X,
} from "lucide-react";
import { adminSignOutAction } from "@/app/admin/actions/auth";
import { SiteLogo } from "@/components/site-logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/artistes", label: "Artistes", icon: Users },
  { href: "/admin/chansons", label: "Chansons", icon: Music2 },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
  { href: "/admin/qr", label: "QR Code", icon: QrCode },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Navigation administration" className="space-y-1">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors",
              active
                ? "bg-gold-500/15 text-cream-50 ring-1 ring-inset ring-gold-500/25"
                : "text-cream-200/60 hover:bg-cream-50/5 hover:text-cream-50",
            )}
          >
            <Icon
              className={cn(
                "size-[17px] shrink-0 transition-colors",
                active ? "text-gold-400" : "text-cream-200/40 group-hover:text-gold-400/80",
              )}
              strokeWidth={1.7}
            />
            <span className="truncate">{item.label}</span>
            {active ? (
              <span className="ml-auto size-1.5 rounded-full bg-gold-400" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({
  clubName,
  tagline,
  logoUrl,
  email,
  children,
}: {
  clubName: string;
  tagline: string;
  logoUrl: string | null;
  email: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-cream-100">
      {/* Barre latérale (bureau) ---------------------------------------- */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col bg-ink-950 lg:flex">
        <div className="px-6 pb-5 pt-6">
          <SiteLogo
            clubName={clubName}
            tagline={tagline}
            logoUrl={logoUrl}
            tone="cream"
          />
        </div>

        <div className="ornament mx-6 mb-2 text-gold-500/40" aria-hidden="true" />

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3.5 pb-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-cream-200/30">
            Administration
          </p>
          <NavLinks pathname={pathname} />
        </div>

        <div className="border-t border-cream-50/10 p-3">
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12px] text-cream-200/60 transition-colors hover:bg-cream-50/5 hover:text-cream-50"
          >
            <ExternalLink className="size-3.5 shrink-0" strokeWidth={1.7} />
            Voir le site public
          </Link>

          <div className="mt-2 rounded-xl bg-cream-50/[0.04] px-3 py-3">
            <p className="truncate text-[11px] text-cream-200/45" title={email ?? undefined}>
              {email ?? "Administrateur"}
            </p>
            <form action={adminSignOutAction} className="mt-2.5">
              <button
                type="submit"
                className="inline-flex items-center gap-2 text-[12px] font-medium text-cream-200/65 transition-colors hover:text-gold-300"
              >
                <LogOut className="size-3.5" strokeWidth={1.7} />
                Se déconnecter
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col lg:pl-[264px] print:pl-0">
        {/* Barre supérieure (mobile) ------------------------------------ */}
        <header className="no-print sticky top-0 z-40 border-b border-ink-900/8 bg-cream-50/92 backdrop-blur-xl lg:hidden">
          <div className="flex h-16 items-center justify-between gap-3 px-4">
            <SiteLogo clubName={clubName} tagline={tagline} logoUrl={logoUrl} />
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={mobileOpen}
              className="flex size-10 items-center justify-center rounded-full border border-ink-900/10 text-ink-700 transition-colors hover:bg-ink-900/5"
            >
              {mobileOpen ? (
                <X className="size-5" strokeWidth={1.7} />
              ) : (
                <Menu className="size-5" strokeWidth={1.7} />
              )}
            </button>
          </div>

          {mobileOpen ? (
            <div className="border-t border-ink-900/8 bg-ink-950 px-3 pb-4 pt-3">
              <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
              <div className="mt-3 flex items-center justify-between border-t border-cream-50/10 px-3 pt-3">
                <Link
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-[12px] text-cream-200/60"
                >
                  <ExternalLink className="size-3.5" strokeWidth={1.7} />
                  Voir le site
                </Link>
                <form action={adminSignOutAction}>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 text-[12px] font-medium text-cream-200/65"
                  >
                    <LogOut className="size-3.5" strokeWidth={1.7} />
                    Déconnexion
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </header>

        <main className="flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-10 lg:py-11 print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
