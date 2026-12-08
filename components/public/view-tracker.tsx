"use client";

import { useEffect } from "react";

/**
 * Compteur de consultation : une seule requête par chanson et par session.
 * Le serveur ajoute une seconde protection via un cookie httpOnly.
 */
export function ViewTracker({
  songId,
  enabled,
}: {
  songId: string;
  enabled: boolean;
}) {
  useEffect(() => {
    if (!enabled) return;

    const key = `consultation:${songId}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Stockage indisponible : le cookie serveur évite les doublons.
    }

    const controller = new AbortController();
    fetch(`/api/songs/${songId}/view`, {
      method: "POST",
      signal: controller.signal,
      keepalive: true,
    }).catch(() => {
      // Le compteur ne doit jamais gêner la lecture.
    });

    return () => controller.abort();
  }, [songId, enabled]);

  return null;
}
