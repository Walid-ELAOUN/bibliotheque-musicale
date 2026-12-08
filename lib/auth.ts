import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Profile } from "@/lib/types";

export type AdminSession = {
  user: {
    id: string;
    email: string | null;
  };
  profile: Profile | null;
  supabase: Awaited<ReturnType<typeof createClient>>;
};

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user: { id: user.id, email: user.email ?? null },
    profile: profile
      ? {
          id: String(profile.id),
          role: profile.role === "admin" ? "admin" : "member",
          created_at: String(profile.created_at),
        }
      : null,
    supabase,
  };
}

/** Authentification + rôle vérifiés côté serveur avant chaque action sensible. */
export async function assertAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
  }
  if (session.profile?.role !== "admin") {
    throw new Error("Cette action est réservée aux administrateurs du club.");
  }
  return session;
}

export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function signOutAction() {
  "use server";

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
