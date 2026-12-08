"use client";

import {
  ARTIST_IMAGES_BUCKET,
  SONG_PDFS_BUCKET,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";
import {
  fileExtension,
  safeOriginalName,
  validateImageFile,
  validatePdfFile,
} from "@/lib/files";

type UploadBucket = typeof ARTIST_IMAGES_BUCKET | typeof SONG_PDFS_BUCKET;

type UploadOptions = {
  bucket: UploadBucket;
  file: File;
  folder: "artists" | "songs" | "branding";
  onProgress?: (percent: number) => void;
};

type UploadResult = {
  path: string;
  publicUrl: string;
  originalName: string;
  size: number;
};

function validateFile(bucket: UploadBucket, file: File): string | null {
  if (bucket === ARTIST_IMAGES_BUCKET) return validateImageFile(file);
  if (bucket === SONG_PDFS_BUCKET) return validatePdfFile(file);
  return "Type de fichier inconnu.";
}

function encodePath(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/**
 * Upload direct navigateur → Supabase Storage avec barre de progression.
 * L'utilisateur doit être connecté ; les politiques Storage vérifient
 * côté serveur qu'il possède bien le rôle administrateur.
 */
export async function uploadAdminFile({
  bucket,
  file,
  folder,
  onProgress,
}: UploadOptions): Promise<UploadResult> {
  const validationError = validateFile(bucket, file);
  if (validationError) throw new Error(validationError);

  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Session expirée. Reconnectez-vous pour importer un fichier.");
  }

  const extension =
    bucket === SONG_PDFS_BUCKET
      ? "pdf"
      : fileExtension(file.name) === "jpeg"
        ? "jpg"
        : fileExtension(file.name);
  const unique = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  const path = `${folder}/${unique}.${extension}`;

  const endpoint = `${supabaseUrl}/storage/v1/object/${bucket}/${encodePath(path)}`;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);
    xhr.setRequestHeader("apikey", supabaseAnonKey);
    xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("cache-control", "3600");
    xhr.setRequestHeader("Content-Type", file.type);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onerror = () =>
      reject(new Error("Connexion interrompue pendant l’import du fichier."));

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }

      let message = `Import impossible (code ${xhr.status}).`;
      try {
        const payload = JSON.parse(xhr.responseText) as {
          message?: string;
          error?: string;
        };
        message = payload.message ?? payload.error ?? message;
      } catch {
        // Réponse non JSON : on conserve le message générique.
      }

      if (xhr.status === 413) {
        message = "Fichier trop volumineux pour le stockage.";
      }
      if (xhr.status === 403 || xhr.status === 401) {
        message = "Accès refusé : votre session administrateur a peut-être expiré.";
      }
      reject(new Error(message));
    };

    xhr.send(file);
  });

  if (onProgress) onProgress(100);

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);

  return {
    path,
    publicUrl: data.publicUrl,
    originalName: safeOriginalName(file.name),
    size: file.size,
  };
}
