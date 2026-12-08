"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useFavorites } from "@/components/public/favorites-provider";

export function FavoritesNavLink({
  variant = "icon",
  className,
}: {
  variant?: "icon" | "text";
  className?: string;
}) {
  const { favorites, ready } = useFavorites();
  const count = ready ? favorites.length : 0;

  if (variant === "text") {
    return (
      <Link href="/favoris" className={className}>
        Favoris
        {count > 0 ? (
          <span className="ml-1.5 rounded-full bg-navy-800/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-navy-800">
            {count}
          </span>
        ) : null}
      </Link>
    );
  }

  return (
    <Link
      href="/favoris"
      aria-label={`Favoris${count > 0 ? ` (${count})` : ""}`}
      className="relative flex size-10 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-navy-50 hover:text-navy-800"
    >
      <Heart className="size-[19px]" strokeWidth={1.6} />
      {count > 0 ? (
        <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-navy-800 text-[9px] font-semibold text-cream-50">
          {count > 9 ? "9+" : count}
        </span>
      ) : null}
    </Link>
  );
}
