"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export function SearchForm({
  initialValue = "",
  placeholder = "Rechercher un artiste ou une chanson…",
  variant = "hero",
  autoFocus = false,
  className,
}: {
  initialValue?: string;
  placeholder?: string;
  variant?: "hero" | "inline" | "admin";
  autoFocus?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = value.trim();
    if (!term) {
      router.push("/recherche");
      return;
    }
    router.push(`/recherche?q=${encodeURIComponent(term)}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className={cn(
        "group flex w-full items-center gap-2",
        variant === "hero" &&
          "rounded-2xl border border-ink-900/12 bg-cream-50/90 p-1.5 pl-4 shadow-card transition focus-within:border-gold-500/70 focus-within:shadow-soft",
        variant === "inline" &&
          "h-11 rounded-xl border border-ink-900/15 bg-cream-50 px-3 focus-within:border-gold-500",
        variant === "admin" &&
          "h-10 rounded-lg border border-ink-900/15 bg-white px-3 focus-within:border-gold-500",
        className,
      )}
    >
      <Search
        className={cn(
          "shrink-0 text-ink-400 transition-colors group-focus-within:text-gold-600",
          variant === "hero" ? "size-5" : "size-4",
        )}
        strokeWidth={1.6}
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        aria-label="Rechercher dans la bibliothèque"
        className={cn(
          "min-w-0 flex-1 bg-transparent text-ink-900 outline-none placeholder:text-ink-400",
          variant === "hero" ? "h-10 text-[15px]" : "h-full text-sm",
          "[&::-webkit-search-cancel-button]:hidden",
        )}
      />
      {value ? (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Effacer la recherche"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-400 hover:bg-ink-900/5 hover:text-ink-700"
        >
          <X className="size-4" />
        </button>
      ) : null}
      <button
        type="submit"
        className={cn(
          "shrink-0 rounded-xl bg-navy-800 font-medium text-cream-50 transition hover:bg-navy-900",
          variant === "hero" ? "h-10 px-5 text-sm" : "h-8 rounded-lg px-3 text-[12px]",
        )}
      >
        Rechercher
      </button>
    </form>
  );
}
