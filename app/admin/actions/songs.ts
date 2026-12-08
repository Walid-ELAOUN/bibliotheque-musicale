"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { errorMessage, fail, type ActionResult } from "@/lib/action-result";
import { assertAdmin } from "@/lib/auth";
import { SONG_PDFS_BUCKET } from "@/lib/constants";
import { songSlug } from "@/lib/format";
import {
  deleteSongFile,
  isValidSongPdfPath,
  removeStorageFiles,
} from "@/lib/storage";
import {
  firstZodError,
  idSchema,
  songCreateSchema,
  songUpdateSchema,
} from "@/lib/validation";

function refreshPublicPages() {
  revalidatePath("/", "layout");
}

export async function createSongAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await assertAdmin();
    const data = songCreateSchema.parse(input);

    if (!isValidSongPdfPath(data.pdf_path)) {
      return fail("Le PDF doit être stocké dans le bucket song-pdfs (dossier songs/).");
    }

    const { data: artist, error: artistError } = await supabase
      .from("artists")
      .select("id")
      .eq("id", data.artist_id)
      .maybeSingle();

    if (artistError) return fail(artistError.message);
    if (!artist) return fail("Artiste introuvable. Actualisez la page.");

    const { data: inserted, error } = await supabase
      .from("songs")
      .insert({
        artist_id: data.artist_id,
        title: data.title,
        slug: songSlug(data.title),
        pdf_path: data.pdf_path,
        pdf_original_name: data.pdf_original_name || null,
        display_order: data.display_order,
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

export async function updateSongAction(
  rawId: string,
  input: unknown,
): Promise<ActionResult<{ id: string; warning?: string }>> {
  try {
    const id = idSchema.parse(rawId);
    const { supabase } = await assertAdmin();
    const data = songUpdateSchema.parse(input);

    if (data.pdf_path && !isValidSongPdfPath(data.pdf_path)) {
      return fail("Le PDF doit être stocké dans le bucket song-pdfs (dossier songs/).");
    }

    const { data: existing, error: fetchError } = await supabase
      .from("songs")
      .select("id, title, slug, pdf_path")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) return fail(fetchError.message);
    if (!existing) return fail("Chanson introuvable.");

    const { data: artist, error: artistError } = await supabase
      .from("artists")
      .select("id")
      .eq("id", data.artist_id)
      .maybeSingle();

    if (artistError) return fail(artistError.message);
    if (!artist) return fail("Artiste introuvable. Actualisez la page.");

    const replacePdf = Boolean(data.pdf_path);
    const nextPdfPath = replacePdf ? data.pdf_path! : (existing.pdf_path as string);

    const payload: Record<string, unknown> = {
      artist_id: data.artist_id,
      title: data.title,
      slug:
        data.title !== existing.title
          ? songSlug(data.title)
          : (existing.slug as string),
      display_order: data.display_order,
    };

    if (replacePdf) {
      payload.pdf_path = nextPdfPath;
      payload.pdf_original_name = data.pdf_original_name || null;
    }

    const { error } = await supabase.from("songs").update(payload).eq("id", id);
    if (error) return fail(error.message);

    let warning: string | undefined;
    if (replacePdf && existing.pdf_path && existing.pdf_path !== nextPdfPath) {
      warning = (await deleteSongFile(existing.pdf_path as string)) ?? undefined;
    }

    refreshPublicPages();
    return { ok: true, id, warning };
  } catch (error) {
    if (error instanceof ZodError) return fail(firstZodError(error));
    return fail(errorMessage(error));
  }
}

export async function deleteSongAction(
  rawId: string,
): Promise<ActionResult<{ warning?: string }>> {
  try {
    const id = idSchema.parse(rawId);
    const { supabase } = await assertAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from("songs")
      .select("id, title, pdf_path")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) return fail(fetchError.message);
    if (!existing) return fail("Chanson introuvable.");

    const { error } = await supabase.from("songs").delete().eq("id", id);
    if (error) return fail(error.message);

    const warning =
      (await deleteSongFile(existing.pdf_path as string)) ?? undefined;

    refreshPublicPages();
    return { ok: true, warning };
  } catch (error) {
    if (error instanceof ZodError) return fail(firstZodError(error));
    return fail(errorMessage(error));
  }
}

export async function removeSongPdfFromStorage(path: string): Promise<void> {
  // Utilisé par le formulaire si l'enregistrement échoue après l'upload.
  try {
    await assertAdmin();
    if (!isValidSongPdfPath(path)) return;
    await removeStorageFiles(SONG_PDFS_BUCKET, [path]);
  } catch {
    // Nettoyage au mieux : ne jamais masquer l'erreur d'enregistrement.
  }
}
