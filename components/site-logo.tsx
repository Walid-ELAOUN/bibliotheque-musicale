import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const DEFAULT_LOGO_LIGHT = "/branding/logo-rastoumiyat-noir.png";
const DEFAULT_LOGO_DARK = "/branding/logo-rastoumiyat-dore.png";

export function SiteLogo({
  clubName,
  tagline,
  logoUrl,
  tone = "ink",
  className,
}: {
  clubName: string;
  tagline?: string | null;
  logoUrl?: string | null;
  tone?: "ink" | "cream";
  className?: string;
}) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)}>
      <Image
        src={logoUrl || (tone === "cream" ? DEFAULT_LOGO_DARK : DEFAULT_LOGO_LIGHT)}
        alt=""
        width={40}
        height={40}
        className="size-10 shrink-0 object-contain"
      />
      <span className="flex min-w-0 flex-col leading-none">
        {tagline ? (
          <span
            className={cn(
              "mt-1 truncate text-[9px] font-semibold uppercase tracking-[0.3em]",
              tone === "cream" ? "text-cream-200/70" : "text-ink-500",
            )}
          >
            {tagline}
          </span>
        ) : null}
      </span>
      <span className="sr-only">Accueil</span>
    </Link>
  );
}
