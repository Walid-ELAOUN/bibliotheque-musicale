import "server-only";

import { ARTIST_IMAGES_BUCKET, SONG_PDFS_BUCKET } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabaseUrl } from "@/lib/supabase/env";

/**
 * Retrouve le chemin Storage à partir d'une URL publique Supabase.
 * Retourne null si l'URL n'appartient pas au bucket attendu.
 */
export function extractStoragePath(
  url: string | null | undefined,
  bucket: string,
): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const marker = `/storage/v1/object/public/${bucket}/`;
    const index = parsed.pathname.indexOf(marker);
    if (index === -1) return null;
    const path = decodeURIComponent(parsed.pathname.slice(index + marker.length));
    if (!path || path.includes("..") || path.startsWith("/")) return null;
    return path;
  } catch {
    return null;
  }
}

export function isValidArtistImageUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  if (!supabaseUrl) return false;
  try {
    const expectedHost = new URL(supabaseUrl).host;
    if (new URL(url).host !== expectedHost) return false;
  } catch {
    return false;
  }
  const path = extractStoragePath(url, ARTIST_IMAGES_BUCKET);
  return Boolean(path && path.startsWith("artists/"));
}

export function isValidLogoUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  if (!supabaseUrl) return false;
  try {
    const expectedHost = new URL(supabaseUrl).host;
    if (new URL(url).host !== expectedHost) return false;
  } catch {
    return false;
  }
  const path = extractStoragePath(url, ARTIST_IMAGES_BUCKET);
  return Boolean(path && path.startsWith("branding/"));
}

export function isValidSongPdfPath(path: string): boolean {
  return (
    path.startsWith("songs/") &&
    path.toLowerCase().endsWith(".pdf") &&
    !path.includes("..") &&
    !path.startsWith("/") &&
    path.length <= 500
  );
}

/**
 * Supprime des fichiers Storage. Les erreurs sont journalisées mais ne
 * bloquent pas la suppression en base (au pire un fichier orphelin).
 */
export async function removeStorageFiles(
  bucket: string,
  paths: Array<string | null | undefined>,
): Promise<string | null> {
  const validPaths = paths.filter((path): path is string => Boolean(path));
  if (validPaths.length === 0) return null;

  try {
    const admin = createAdminClient();
    const { error } = await admin.storage.from(bucket).remove(validPaths);
    if (error) {
      console.error(`[storage] suppression ${bucket}:`, error.message);
      return `Fichiers non supprimés du stockage : ${error.message}`;
    }
    return null;
  } catch (error) {
    console.error(`[storage] suppression ${bucket}:`, error);
    return "Fichiers non supprimés du stockage (configuration serveur incomplète).";
  }
}

export async function deleteArtistImageFile(url: string | null | undefined) {
  const path = extractStoragePath(url, ARTIST_IMAGES_BUCKET);
  if (!path || !path.startsWith("artists/")) return null;
  return removeStorageFiles(ARTIST_IMAGES_BUCKET, [path]);
}

export async function deleteLogoFile(url: string | null | undefined) {
  const path = extractStoragePath(url, ARTIST_IMAGES_BUCKET);
  if (!path || !path.startsWith("branding/")) return null;
  return removeStorageFiles(ARTIST_IMAGES_BUCKET, [path]);
}

export async function deleteSongFile(path: string | null | undefined) {
  if (!path) return null;
  return removeStorageFiles(SONG_PDFS_BUCKET, [path]);
}
