"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useFavorites } from "@/components/public/favorites-provider";
import type { FavoriteSong } from "@/lib/types";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  song,
  className,
  withLabel = false,
}: {
  song: FavoriteSong;
  className?: string;
  withLabel?: boolean;
}) {
  const { isFavorite, toggleFavorite, ready } = useFavorites();
  const active = ready && isFavorite(song.id);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      title={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      onClick={() => {
        toggleFavorite(song);
        toast(active ? "Retiré des favoris" : "Ajouté à vos favoris", {
          description: song.title,
          duration: 2200,
        });
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full transition-colors",
        withLabel
          ? "h-10 border border-ink-900/15 bg-cream-50/70 px-4 text-[13px] font-medium text-ink-700 hover:border-navy-700/30 hover:text-navy-800"
          : "size-9 text-ink-400 hover:bg-navy-50 hover:text-navy-700",
        active && (withLabel ? "border-navy-700/30 text-navy-800" : "text-navy-700"),
        className,
      )}
    >
      <Heart
        className={cn("size-[17px] transition-transform", active && "fill-current")}
        strokeWidth={1.7}
      />
      {withLabel ? <span>{active ? "Dans vos favoris" : "Ajouter aux favoris"}</span> : null}
    </button>
  );
}
