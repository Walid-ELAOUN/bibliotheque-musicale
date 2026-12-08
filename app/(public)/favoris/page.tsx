"use client";

import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useFavorites } from "@/components/public/favorites-provider";
import { EmptyState } from "@/components/ui/badge";

export default function FavoritesPage() {
  const { favorites, ready, removeFavorite } = useFavorites();

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Votre sélection</p>
        <h1 className="mt-3 font-display text-[clamp(2.4rem,7vw,4.2rem)] leading-[0.95] text-ink-950">
          Mes favoris
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          Vos chansons préférées sont enregistrées sur cet appareil, sans
          inscription. Elles restent disponibles même après avoir fermé le site.
        </p>
      </header>

      <div className="mt-10">
        {!ready ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-xl bg-cream-300/40"
              />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <EmptyState
            icon={<Heart className="size-5" strokeWidth={1.6} />}
            title="Aucun favori pour le moment"
            description="Ouvrez une chanson puis touchez le cœur pour l’ajouter ici. Vous retrouverez facilement votre sélection lors des prochaines séances."
            action={
              <Link
                href="/artistes"
                className="inline-flex h-10 items-center rounded-xl bg-navy-800 px-5 text-[13px] font-medium text-cream-50 transition-colors hover:bg-navy-900"
              >
                Parcourir les artistes
              </Link>
            }
          />
        ) : (
          <>
            <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-400">
              <span className="h-px w-8 bg-gold-500/50" />
              {favorites.length} {favorites.length > 1 ? "chansons" : "chanson"}
            </div>
            <ul className="divide-y divide-ink-900/6">
              {favorites.map((song) => (
                <li key={song.id} className="group flex items-center gap-3 py-3.5 sm:gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-navy-700/15 bg-navy-50 text-navy-700">
                    <Heart className="size-4 fill-current" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/chansons/${song.slug}`}
                      className="block truncate font-display text-[19px] font-semibold text-ink-950 transition-colors hover:text-navy-800"
                    >
                      {song.title}
                    </Link>
                    <Link
                      href={song.artistSlug ? `/artistes/${song.artistSlug}` : "/artistes"}
                      className="mt-0.5 block truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-500 transition-colors hover:text-gold-700"
                    >
                      {song.artistName}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFavorite(song.id)}
                    aria-label={`Retirer ${song.title} des favoris`}
                    className="flex size-9 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-navy-50 hover:text-navy-700"
                  >
                    <Trash2 className="size-4" strokeWidth={1.6} />
                  </button>
                  <Link
                    href={`/chansons/${song.slug}`}
                    className="hidden h-9 items-center rounded-lg border border-ink-900/12 px-3 text-[12px] font-medium text-ink-600 transition-colors hover:border-gold-500/50 hover:text-ink-950 sm:inline-flex"
                  >
                    Consulter
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
