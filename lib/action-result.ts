export type ActionResult<T = object> =
  | ({ ok: true; warning?: string } & T)
  | { ok: false; error: string };

export function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Une erreur inattendue est survenue. Veuillez réessayer.";
}
