"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { errorMessage, fail, type ActionResult } from "@/lib/action-result";
import { assertAdmin } from "@/lib/auth";
import { artistSlug } from "@/lib/format";
import {
  ARTIST_IMAGES_BUCKET,
  SONG_PDFS_BUCKET,
} from "@/lib/constants";
import {
  deleteArtistImageFile,
  extractStoragePath,
  isValidArtistImageUrl,
  removeStorageFiles,
} from "@/lib/storage";
import { artistInputSchema, firstZodError, idSchema } from "@/lib/validation";

function refreshPublicPages() {
  revalidatePath("/", "layout");
}

export async function createArtistAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await assertAdmin();
    const data = artistInputSchema.parse(input);

    if (!isValidArtistImageUrl(data.image_url)) {
      return fail("L’image doit provenir du bucket artist-images du projet.");
    }

    const { data: inserted, error } = await supabase
      .from("artists")
      .insert({
        name: data.name,
        slug: artistSlug(data.name),
        description: data.description?.trim() || null,
        display_order: data.display_order,
        image_url: data.remove_image ? null : data.image_url || null,
      })
      .select("id")
      .single();

    if (error) return fail(error.message);

    refreshPublicPages();
    return { ok: true, id: String(inserted.id) };
  } catch (error) {
    if (error instanceof ZodError) return fail(firstZodError(error));
    return fail(errorMessage(error));
  }
}

export async function updateArtistAction(
  rawId: string,
  input: unknown,
): Promise<ActionResult<{ id: string; warning?: string }>> {
  try {
    const id = idSchema.parse(rawId);
    const { supabase } = await assertAdmin();
    const data = artistInputSchema.parse(input);

    if (!isValidArtistImageUrl(data.image_url)) {
      return fail("L’image doit provenir du bucket artist-images du projet.");
    }

    const { data: existing, error: fetchError } = await supabase
      .from("artists")
      .select("id, name, slug, image_url")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) return fail(fetchError.message);
    if (!existing) return fail("Artiste introuvable.");

    const nextImage = data.remove_image
      ? null
      : (data.image_url || (existing.image_url as string | null));

    const { error } = await supabase
      .from("artists")
      .update({
        name: data.name,
        slug:
          data.name !== existing.name
            ? artistSlug(data.name)
            : (existing.slug as string),
        description: data.description?.trim() || null,
        display_order: data.display_order,
        image_url: nextImage,
      })
      .eq("id", id);

    if (error) return fail(error.message);

    let warning: string | undefined;
    if (existing.image_url && existing.image_url !== nextImage) {
      warning = (await deleteArtistImageFile(existing.image_url as string)) ?? undefined;
    }

    refreshPublicPages();
    return { ok: true, id, warning };
  } catch (error) {
    if (error instanceof ZodError) return fail(firstZodError(error));
    return fail(errorMessage(error));
  }
}

export async function deleteArtistAction(
  rawId: string,
): Promise<ActionResult<{ warning?: string }>> {
  try {
    const id = idSchema.parse(rawId);
    const { supabase } = await assertAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from("artists")
      .select("id, name, image_url, songs(pdf_path)")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) return fail(fetchError.message);
    if (!existing) return fail("Artiste introuvable.");

    const { error } = await supabase.from("artists").delete().eq("id", id);
    if (error) return fail(error.message);

    const record = existing as Record<string, unknown>;
    const songs = Array.isArray(record.songs)
      ? (record.songs as Array<{ pdf_path?: string }>)
      : [];

    const imagePath = extractStoragePath(
      existing.image_url as string | null,
      ARTIST_IMAGES_BUCKET,
    );
    const warnings = await Promise.all([
      removeStorageFiles(
        SONG_PDFS_BUCKET,
        songs.map((song) => song.pdf_path).filter(Boolean),
      ),
      imagePath ? removeStorageFiles(ARTIST_IMAGES_BUCKET, [imagePath]) : null,
    ]);

    refreshPublicPages();
    const warning = warnings.filter(Boolean).join(" ");
    return { ok: true, warning: warning || undefined };
  } catch (error) {
    if (error instanceof ZodError) return fail(firstZodError(error));
    return fail(errorMessage(error));
  }
}
