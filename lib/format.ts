/**
 * Translittération arabe → latin, puis slug ASCII.
 * Utilisée côté application pour produire des URL lisibles ; le trigger SQL
 * garantit ensuite l'unicité (suffixes -2, -3…).
 */
const ARABIC_MAP: Record<string, string> = {
  ا: "a",
  أ: "a",
  إ: "i",
  آ: "a",
  ب: "b",
  ت: "t",
  ث: "th",
  ج: "j",
  ح: "h",
  خ: "kh",
  د: "d",
  ذ: "dh",
  ر: "r",
  ز: "z",
  س: "s",
  ش: "ch",
  ص: "s",
  ض: "d",
  ط: "t",
  ظ: "dh",
  ع: "a",
  غ: "gh",
  ف: "f",
  ق: "q",
  ك: "k",
  ل: "l",
  م: "m",
  ن: "n",
  ه: "h",
  و: "ou",
  ي: "i",
  ى: "a",
  ة: "a",
  ء: "",
  ئ: "e",
  ؤ: "ou",
};

const LATIN_MAP: Record<string, string> = {
  œ: "oe",
  æ: "ae",
  ß: "ss",
  ø: "o",
  đ: "d",
  ł: "l",
};

export function slugifyBase(value: string): string {
  let text = value.trim();

  text = text.replace(/[\u0600-\u06FF]/g, (char) => ARABIC_MAP[char] ?? "");
  text = text.toLowerCase().replace(/[œæßøđł]/g, (char) => LATIN_MAP[char] ?? char);
  text = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  text = text.replace(/['’`]/g, "-");
  text = text.replace(/[^a-z0-9]+/g, "-");
  text = text.replace(/^-+|-+$/g, "");
  text = text.replace(/-{2,}/g, "-").slice(0, 80).replace(/-+$/g, "");

  return text || "sans-titre";
}

/** URL de base ; l'unicité réelle est assurée par la base de données. */
export function artistSlug(name: string): string {
  return slugifyBase(name) || "artiste";
}

export function songSlug(title: string): string {
  return slugifyBase(title) || "chanson";
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatViews(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toLocaleString("fr-FR", {
      maximumFractionDigits: 1,
    })} M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toLocaleString("fr-FR", {
      maximumFractionDigits: 1,
    })} k`;
  }
  return count.toLocaleString("fr-FR");
}

export function formatDate(value: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count} ${count > 1 ? plural : singular}`;
}
