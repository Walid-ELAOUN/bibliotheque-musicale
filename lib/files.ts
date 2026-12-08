import {
  IMAGE_EXTENSIONS,
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  PDF_MAX_BYTES,
} from "@/lib/constants";

export function fileExtension(name: string): string {
  const index = name.lastIndexOf(".");
  if (index === -1) return "";
  return name.slice(index + 1).toLowerCase();
}

export function validateImageFile(file: File): string | null {
  if (!IMAGE_MIME_TYPES.includes(file.type as (typeof IMAGE_MIME_TYPES)[number])) {
    return "Format d’image non accepté. Utilisez JPG, PNG ou WebP.";
  }
  if (!IMAGE_EXTENSIONS.includes(fileExtension(file.name) as (typeof IMAGE_EXTENSIONS)[number])) {
    return "L’extension de l’image doit être .jpg, .jpeg, .png ou .webp.";
  }
  if (file.size > IMAGE_MAX_BYTES) {
    return "L’image ne doit pas dépasser 5 Mo.";
  }
  if (file.size === 0) return "Le fichier image est vide.";
  return null;
}

export function validatePdfFile(file: File): string | null {
  if (file.type !== "application/pdf" || fileExtension(file.name) !== "pdf") {
    return "Le fichier doit être un PDF valide (.pdf).";
  }
  if (file.size > PDF_MAX_BYTES) {
    return "Le PDF ne doit pas dépasser 25 Mo.";
  }
  if (file.size === 0) return "Le fichier PDF est vide.";
  return null;
}

export function safeOriginalName(name: string): string {
  return name.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 255);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toLocaleString("fr-FR", {
    maximumFractionDigits: 1,
  })} Mo`;
}
