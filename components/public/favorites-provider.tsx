"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { FavoriteSong } from "@/lib/types";

const STORAGE_KEY = "club-chant-favoris-v1";

type FavoritesContextValue = {
  favorites: FavoriteSong[];
  ready: boolean;
  isFavorite: (songId: string) => boolean;
  toggleFavorite: (song: FavoriteSong) => void;
  removeFavorite: (songId: string) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readStorage(): FavoriteSong[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is FavoriteSong => {
        if (!item || typeof item !== "object") return false;
        const record = item as Record<string, unknown>;
        return (
          typeof record.id === "string" &&
          typeof record.title === "string" &&
          typeof record.slug === "string" &&
          typeof record.artistName === "string" &&
          typeof record.artistSlug === "string"
        );
      })
      .slice(0, 200);
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteSong[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFavorites(readStorage());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Stockage indisponible (navigation privée) : les favoris restent
      // utilisables pour la session en cours.
    }
  }, [favorites, ready]);

  const isFavorite = useCallback(
    (songId: string) => favorites.some((song) => song.id === songId),
    [favorites],
  );

  const toggleFavorite = useCallback((song: FavoriteSong) => {
    setFavorites((current) => {
      if (current.some((item) => item.id === song.id)) {
        return current.filter((item) => item.id !== song.id);
      }
      return [song, ...current].slice(0, 200);
    });
  }, []);

  const removeFavorite = useCallback((songId: string) => {
    setFavorites((current) => current.filter((item) => item.id !== songId));
  }, []);

  const value = useMemo(
    () => ({ favorites, ready, isFavorite, toggleFavorite, removeFavorite }),
    [favorites, ready, isFavorite, toggleFavorite, removeFavorite],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites doit être utilisé dans FavoritesProvider.");
  }
  return context;
}
