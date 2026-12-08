import { cn } from "@/lib/utils";

export function LogoMark({
  className,
  tone = "ink",
}: {
  className?: string;
  tone?: "ink" | "cream";
}) {
  const line = tone === "cream" ? "#f8f3ea" : "#101827";
  return (
    <svg
      viewBox="0 0 48 52"
      fill="none"
      aria-hidden="true"
      className={cn("size-10", className)}
    >
      <path
        d="M5 50V24.5C5 13.7 13.5 5 24 5s19 8.7 19 19.5V50"
        stroke={line}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M11.5 50V25.2C11.5 17.4 17.1 11 24 11s12.5 6.4 12.5 14.2V50"
        stroke={line}
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.35"
      />
      <path d="M24 46V15" stroke="#bf995a" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M19 46V20" stroke="#bf995a" strokeWidth="0.65" strokeLinecap="round" opacity="0.65" />
      <path d="M29 46V20" stroke="#bf995a" strokeWidth="0.65" strokeLinecap="round" opacity="0.65" />
      <circle cx="24" cy="11.5" r="2.1" fill="#bf995a" />
      <path d="M19 46h10" stroke={line} strokeWidth="0.8" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex items-center justify-center gap-3 text-gold-600", className)}
      aria-hidden="true"
    >
      <span className="h-px w-12 bg-current opacity-50" />
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none">
        <path
          d="M12 2.5 14.4 9.6 21.5 12l-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4L12 2.5Z"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>
      <span className="h-px w-12 bg-current opacity-50" />
    </div>
  );
}
