"use client";

import Link from "next/link";
import { ChevronRight, Eye, FileText } from "lucide-react";
import { FavoriteButton } from "@/components/public/favorite-button";
import type { SongWithArtist } from "@/lib/types";
import { formatViews } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SongRow({
  song,
  showArtist = false,
  rank,
  className,
}: {
  song: SongWithArtist;
  showArtist?: boolean;
  rank?: number;
  className?: string;
}) {
  const favorite = {
    id: song.id,
    title: song.title,
    slug: song.slug,
    artistName: song.artist?.name ?? "Artiste",
    artistSlug: song.artist?.slug ?? "",
  };

  return (
    <div
      className={cn(
        "group relative flex items-center gap-3 rounded-xl border border-transparent px-2 py-2.5 transition-colors hover:border-ink-900/8 hover:bg-cream-50/80 sm:gap-4",
        className,
      )}
    >
      {typeof rank === "number" ? (
        <span className="w-6 shrink-0 text-center font-display text-lg text-gold-600">
          {String(rank).padStart(2, "0")}
        </span>
      ) : (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-navy-800/12 bg-navy-50 text-navy-700 transition-colors group-hover:border-navy-800/25">
          <FileText className="size-[17px]" strokeWidth={1.5} aria-hidden="true" />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <Link
          href={`/chansons/${song.slug}`}
          className="block truncate font-display text-[18px] font-semibold leading-snug text-ink-950 transition-colors hover:text-navy-800 sm:text-[19px]"
        >
          {song.title}
        </Link>
        {showArtist ? (
          song.artist?.slug ? (
            <Link
              href={`/artistes/${song.artist.slug}`}
              className="mt-0.5 flex min-h-6 w-fit max-w-full items-center text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-500 transition-colors hover:text-gold-700"
            >
              <span className="truncate">{song.artist.name}</span>
            </Link>
          ) : (
            <span className="mt-0.5 flex min-h-6 w-fit max-w-full items-center text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-500">
              <span className="truncate">{song.artist?.name ?? "Artiste"}</span>
            </span>
          )
        ) : null}
      </div>

      <span className="hidden shrink-0 items-center gap-1.5 text-[11px] tabular-nums text-ink-400 sm:flex">
        <Eye className="size-3.5" strokeWidth={1.6} aria-hidden="true" />
        {formatViews(song.views_count)}
      </span>

      <FavoriteButton song={favorite} />

      <Link
        href={`/chansons/${song.slug}`}
        aria-label={`Consulter les paroles de ${song.title}`}
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-ink-900/10 text-ink-400 transition-colors hover:border-gold-500/50 hover:bg-gold-100 hover:text-gold-800"
      >
        <ChevronRight className="size-4" strokeWidth={1.7} />
      </Link>
    </div>
  );
}
