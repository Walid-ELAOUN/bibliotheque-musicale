import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ArtistImage } from "@/components/public/artist-image";
import type { ArtistWithCount } from "@/lib/types";
import { pluralize } from "@/lib/format";

export function ArtistCard({
  artist,
  priority = false,
  index = 0,
}: {
  artist: ArtistWithCount;
  priority?: boolean;
  index?: number;
}) {
  return (
    <Link
      href={`/artistes/${artist.slug}`}
      className="group block animate-rise focus-visible:rounded-[1.4rem]"
      style={{ animationDelay: `${Math.min(index, 9) * 55}ms` }}
    >
      <div className="relative overflow-hidden rounded-[1.4rem] border border-ink-900/10 bg-cream-50 shadow-card transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:border-gold-500/35 group-hover:shadow-soft">
        <ArtistImage
          name={artist.name}
          src={artist.image_url}
          priority={priority}
          className="aspect-[4/5]"
        />
        <span className="absolute right-2.5 top-2.5 rounded-full border border-cream-50/40 bg-ink-950/35 px-2.5 py-1 text-[10px] font-medium text-cream-50 backdrop-blur-md">
          {pluralize(artist.song_count, "chanson")}
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h3 className="truncate font-display text-[19px] font-semibold leading-tight text-ink-950 transition-colors group-hover:text-navy-800">
            {artist.name}
          </h3>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.19em] text-ink-400">
            Consulter la bibliothèque
          </p>
        </div>
        <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full border border-ink-900/10 text-ink-400 transition-all duration-300 group-hover:border-gold-500/50 group-hover:bg-gold-100 group-hover:text-gold-800">
          <ArrowUpRight className="size-3.5" strokeWidth={1.7} />
        </span>
      </div>
    </Link>
  );
}
