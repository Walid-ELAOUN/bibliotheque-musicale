import Image from "next/image";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ArtistAvatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  if (src) {
    return (
      <span
        className={cn(
          "relative block size-10 shrink-0 overflow-hidden rounded-full border border-ink-900/10 bg-cream-200",
          className,
        )}
      >
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          sizes="80px"
          className="object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full border border-ink-900/10 bg-cream-200 font-display text-[13px] font-semibold text-navy-800",
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
