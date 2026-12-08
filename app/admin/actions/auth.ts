"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type LoginState = {
  error?: string;
};

const MAX_EMAIL_LENGTH = 320;

function safeNextPath(value: string | null): string {
  if (!value) return "/admin";
  if (!value.startsWith("/admin") || value.startsWith("//")) return "/admin";
  return value;
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(String(formData.get("suivant") ?? ""));

  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase n’est pas encore configuré. Ajoutez les variables d’environnement pour activer l’administration.",
    };
  }

  if (!email || email.length > MAX_EMAIL_LENGTH || !password) {
    return { error: "Veuillez renseigner votre adresse e-mail et votre mot de passe." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const message = error.message.toLowerCase().includes("invalid login")
      ? "Adresse e-mail ou mot de passe incorrect."
      : error.message;
    return { error: message };
  }

  redirect(next);
}

export async function adminSignOutAction(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
