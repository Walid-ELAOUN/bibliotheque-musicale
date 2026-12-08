import Image from "next/image";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ArtistImage({
  name,
  src,
  className,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw",
  priority = false,
}: {
  name: string;
  src?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-cream-200", className)}>
        <Image
          src={src}
          alt={`Portrait de ${name}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/20 via-transparent to-transparent opacity-60" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-cream-200",
        className,
      )}
      role="img"
      aria-label={`Portrait de ${name}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_20%,#fdfbf7_0%,#f1e8d9_55%,#e7dac5_100%)]" />
      <div className="absolute inset-0 opacity-[0.55] [background-image:linear-gradient(rgba(18,33,58,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(18,33,58,0.055)_1px,transparent_1px)] [background-size:26px_26px]" />
      <svg
        viewBox="0 0 200 250"
        fill="none"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 mx-auto h-[88%] w-[78%] text-gold-600/55"
        preserveAspectRatio="xMidYMax meet"
      >
        <path
          d="M18 250V102C18 56 54.7 19 100 19s82 37 82 83v148"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0.7"
        />
        <path
          d="M31 250V105c0-38 30.9-69 69-69s69 31 69 69v145"
          stroke="currentColor"
          strokeWidth="0.5"
          opacity="0.5"
        />
        <path d="M100 250V54" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        <circle cx="100" cy="48" r="2.4" fill="currentColor" opacity="0.8" />
        <path
          d="M78 250v-88c0-12.2 9.8-22 22-22s22 9.8 22 22v88"
          stroke="currentColor"
          strokeWidth="0.4"
          opacity="0.35"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center pb-8">
        <span className="font-display text-[clamp(2.75rem,7vw,4.5rem)] font-medium leading-none tracking-[-0.04em] text-navy-800/80">
          {initials(name)}
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center pb-4">
        <span className="font-arabic text-[11px] tracking-[0.2em] text-gold-700/80" dir="rtl">
          مكتبة الأغاني
        </span>
      </div>
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-ink-900/5" />
    </div>
  );
}
