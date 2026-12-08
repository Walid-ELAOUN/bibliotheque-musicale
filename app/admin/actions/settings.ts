"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { errorMessage, fail, type ActionResult } from "@/lib/action-result";
import { assertAdmin } from "@/lib/auth";
import { deleteLogoFile, isValidLogoUrl } from "@/lib/storage";
import { firstZodError, settingsInputSchema } from "@/lib/validation";

export async function updateSettingsAction(
  input: unknown,
): Promise<ActionResult<{ warning?: string }>> {
  try {
    const { supabase } = await assertAdmin();
    const data = settingsInputSchema.parse(input);

    if (!isValidLogoUrl(data.logo_url)) {
      return fail("Le logo doit provenir du bucket artist-images (dossier branding/).");
    }

    const { data: existing } = await supabase
      .from("settings")
      .select("logo_url")
      .eq("id", 1)
      .maybeSingle();

    const nextLogo = data.remove_logo
      ? null
      : (data.logo_url || ((existing?.logo_url as string | null) ?? null));

    const { error } = await supabase.from("settings").upsert(
      {
        id: 1,
        club_name: data.club_name,
        tagline: data.tagline,
        site_description: data.site_description?.trim() || null,
        public_url: data.public_url?.trim() || null,
        logo_url: nextLogo,
      },
      { onConflict: "id" },
    );

    if (error) return fail(error.message);

    let warning: string | undefined;
    if (existing?.logo_url && existing.logo_url !== nextLogo) {
      warning = (await deleteLogoFile(existing.logo_url as string)) ?? undefined;
    }

    revalidatePath("/", "layout");
    return { ok: true, warning };
  } catch (error) {
    if (error instanceof ZodError) return fail(firstZodError(error));
    return fail(errorMessage(error));
  }
}
