export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

/**
 * L'application bascule en mode démonstration (lecture seule, données
 * fictives clairement signalées) tant que Supabase n'est pas configuré.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
