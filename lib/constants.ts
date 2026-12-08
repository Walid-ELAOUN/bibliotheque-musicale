export const ARTIST_IMAGES_BUCKET = "artist-images";
export const SONG_PDFS_BUCKET = "song-pdfs";

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 Mo
export const PDF_MAX_BYTES = 25 * 1024 * 1024; // 25 Mo

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"] as const;

export const DEFAULT_SETTINGS = {
  id: 1,
  club_name: "رستوميات",
  tagline: "Bibliothèque musicale",
  site_description: "Retrouvez vos artistes et leurs chansons préférées.",
  public_url: null,
  logo_url: null,
} as const;

export const SITE_FALLBACK_URL = "http://localhost:3000";

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return SITE_FALLBACK_URL;
}
