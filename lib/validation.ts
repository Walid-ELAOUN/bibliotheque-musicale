import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Texte trop long (${max} caractères maximum).`)
    .optional()
    .nullable();

const displayOrder = z.coerce
  .number()
  .int("L’ordre d’affichage doit être un nombre entier.")
  .min(0, "L’ordre doit être positif ou nul.")
  .max(99999)
  .default(0);

export const artistInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom de l’artiste doit contenir au moins 2 caractères.")
    .max(160, "Le nom ne peut pas dépasser 160 caractères."),
  description: optionalText(2000),
  display_order: displayOrder,
  image_url: z
    .string()
    .trim()
    .url("L’adresse de l’image est invalide.")
    .max(800)
    .optional()
    .nullable(),
  remove_image: z.boolean().optional().default(false),
});

export type ArtistInput = z.infer<typeof artistInputSchema>;

export const songCreateSchema = z.object({
  artist_id: z.string().uuid("Artiste invalide."),
  title: z
    .string()
    .trim()
    .min(1, "Le titre de la chanson est obligatoire.")
    .max(200, "Le titre ne peut pas dépasser 200 caractères."),
  pdf_path: z
    .string()
    .trim()
    .min(1, "Le fichier PDF est obligatoire.")
    .max(500),
  pdf_original_name: optionalText(255),
  display_order: displayOrder,
});

export const songUpdateSchema = songCreateSchema.extend({
  pdf_path: z.string().trim().max(500).optional(),
  pdf_original_name: optionalText(255),
});

export type SongCreateInput = z.infer<typeof songCreateSchema>;
export type SongUpdateInput = z.infer<typeof songUpdateSchema>;

export const settingsInputSchema = z.object({
  club_name: z
    .string()
    .trim()
    .min(1, "Le nom du club est obligatoire.")
    .max(120, "Le nom du club ne peut pas dépasser 120 caractères."),
  tagline: z
    .string()
    .trim()
    .min(1, "Le sous-titre est obligatoire.")
    .max(160, "Le sous-titre ne peut pas dépasser 160 caractères."),
  site_description: optionalText(500),
  public_url: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .refine(
      (value) => !value || /^https?:\/\/[^\s]+$/i.test(value),
      "L’adresse du site doit commencer par http:// ou https://.",
    ),
  logo_url: z
    .string()
    .trim()
    .url("L’adresse du logo est invalide.")
    .max(800)
    .optional()
    .nullable(),
  remove_logo: z.boolean().optional().default(false),
});

export type SettingsInput = z.infer<typeof settingsInputSchema>;

export const idSchema = z.string().uuid("Identifiant invalide.");

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Données invalides.";
}
