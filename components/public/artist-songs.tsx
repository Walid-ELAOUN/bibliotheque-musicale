"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { SongRow } from "@/components/public/song-row";
import type { Song } from "@/lib/types";

type SortMode = "alpha" | "order";

export function ArtistSongs({
  songs,
  artistName,
}: {
  songs: Song[];
  artistName: string;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("alpha");

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("fr");
    const matches = needle
      ? songs.filter((song) =>
          song.title.toLocaleLowerCase("fr").includes(needle),
        )
      : [...songs];

    matches.sort((a, b) => {
      if (sort === "order") {
        return a.display_order - b.display_order || a.title.localeCompare(b.title, "fr");
      }
      return a.title.localeCompare(b.title, "fr", { sensitivity: "base" });
    });

    return matches;
  }, [songs, query, sort]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400"
            strokeWidth={1.7}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Rechercher dans ${artistName}…`}
            aria-label={`Rechercher une chanson de ${artistName}`}
            className="h-11 w-full rounded-xl border border-ink-900/15 bg-cream-50 pl-10 pr-4 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15 [&::-webkit-search-cancel-button]:hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400 sm:inline">
            {filtered.length} / {songs.length}
          </span>
          <label className="relative inline-flex items-center gap-2">
            <SlidersHorizontal className="pointer-events-none absolute left-3 size-3.5 text-ink-500" strokeWidth={1.7} />
            <span className="sr-only">Trier les chansons</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortMode)}
              className="h-10 cursor-pointer appearance-none rounded-lg border border-ink-900/15 bg-cream-50 pl-9 pr-8 text-[12px] font-medium text-ink-700 outline-none focus:border-gold-500"
            >
              <option value="alpha">Tri alphabétique</option>
              <option value="order">Ordre du club</option>
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[9px] text-ink-400">▼</span>
          </label>
        </div>
      </div>

      <div className="mt-5 divide-y divide-ink-900/6">
        {filtered.length > 0 ? (
          filtered.map((song) => (
            <SongRow
              key={song.id}
              song={{ ...song, artist: null }}
              className="py-3"
            />
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-ink-900/15 bg-cream-50/50 px-6 py-12 text-center">
            <p className="font-display text-xl text-ink-800">
              Aucune chanson ne correspond à « {query} »
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-navy-800 underline decoration-navy-800/30 underline-offset-4 hover:decoration-navy-800"
            >
              Effacer la recherche
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
