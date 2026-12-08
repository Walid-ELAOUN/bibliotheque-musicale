import "server-only";

import { DEMO_ARTISTS, DEMO_SONGS, DEMO_SETTINGS } from "@/lib/demo-data";
import { demoMode, normalizeSongWithArtist } from "@/lib/data";
import { getSettings } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type {
  Artist,
  ArtistWithCount,
  LibraryStats,
  Settings,
  SongWithArtist,
} from "@/lib/types";

/**
 * Requêtes de l'espace d'administration. Elles utilisent le client Supabase
 * lié à la session : les politiques RLS s'appliquent comme pour les actions.
 */

function toArtistWithCount(row: Record<string, unknown>): ArtistWithCount {
  const nested = Array.isArray(row.songs) ? row.songs : [];
  const first = nested[0] as { count?: number } | undefined;

  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    image_url: (row.image_url as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    display_order: Number(row.display_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
    song_count: Number(first?.count ?? 0),
  };
}

function demoSongPage(
  filters: Required<Pick<AdminSongFilters, "page" | "pageSize">> & AdminSongFilters,
): AdminSongPage {
  const needle = (filters.q ?? "").toLocaleLowerCase("fr");

  const filtered = DEMO_SONGS.filter((song) => {
    const matchesTitle = needle
      ? song.title.toLocaleLowerCase("fr").includes(needle)
      : true;
    const matchesArtist = filters.artistId
      ? song.artist_id === filters.artistId
      : true;
    return matchesTitle && matchesArtist;
  }).sort((a, b) => b.created_at.localeCompare(a.created_at));

  const from = (filters.page - 1) * filters.pageSize;
  return {
    songs: filtered.slice(from, from + filters.pageSize),
    total: filtered.length,
    page: filters.page,
    pageSize: filters.pageSize,
    pageCount: Math.max(1, Math.ceil(filtered.length / filters.pageSize)),
  };
}

function sanitizeSearchTerm(value: string | undefined): string {
  return (value ?? "").replace(/[%_\\]/g, " ").trim().slice(0, 80);
}

export async function getLibraryStats(): Promise<LibraryStats> {
  if (demoMode) {
    return {
      artists_count: DEMO_ARTISTS.length,
      songs_count: DEMO_SONGS.length,
      views_total: DEMO_SONGS.reduce((sum, song) => sum + song.views_count, 0),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_library_stats");

  if (error) throw new Error(error.message);

  const row = (Array.isArray(data) ? data[0] : data) as
    | { artists_count?: number; songs_count?: number; views_total?: number }
    | null;

  return {
    artists_count: Number(row?.artists_count ?? 0),
    songs_count: Number(row?.songs_count ?? 0),
    views_total: Number(row?.views_total ?? 0),
  };
}

export type AdminDashboard = {
  stats: LibraryStats;
  recentSongs: SongWithArtist[];
  recentArtists: ArtistWithCount[];
  topSongs: SongWithArtist[];
};

export async function getAdminDashboard(): Promise<AdminDashboard> {
  if (demoMode) {
    const recentSongs = [...DEMO_SONGS]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 6);
    const recentArtists = [...DEMO_ARTISTS]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 5);
    const topSongs = [...DEMO_SONGS]
      .sort((a, b) => b.views_count - a.views_count)
      .slice(0, 5);

    return {
      stats: {
        artists_count: DEMO_ARTISTS.length,
        songs_count: DEMO_SONGS.length,
        views_total: DEMO_SONGS.reduce((sum, song) => sum + song.views_count, 0),
      },
      recentSongs,
      recentArtists,
      topSongs,
    };
  }

  const supabase = await createClient();
  const [stats, recentSongsRes, recentArtistsRes, topSongsRes] =
    await Promise.all([
      getLibraryStats(),
      supabase
        .from("songs")
        .select("*, artist:artists(id,name,slug,image_url)")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("artists")
        .select("*, songs(count)")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("songs")
        .select("*, artist:artists(id,name,slug,image_url)")
        .order("views_count", { ascending: false })
        .limit(5),
    ]);

  if (recentSongsRes.error) throw new Error(recentSongsRes.error.message);
  if (recentArtistsRes.error) throw new Error(recentArtistsRes.error.message);
  if (topSongsRes.error) throw new Error(topSongsRes.error.message);

  return {
    stats,
    recentSongs: (recentSongsRes.data ?? []).map((row) =>
      normalizeSongWithArtist(row as Record<string, unknown>),
    ),
    recentArtists: (recentArtistsRes.data ?? []).map((row) =>
      toArtistWithCount(row as Record<string, unknown>),
    ),
    topSongs: (topSongsRes.data ?? []).map((row) =>
      normalizeSongWithArtist(row as Record<string, unknown>),
    ),
  };
}

export async function getAdminArtists(): Promise<ArtistWithCount[]> {
  if (demoMode) {
    return [...DEMO_ARTISTS].sort(
      (a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name, "fr"),
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artists")
    .select("*, songs(count)")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) =>
    toArtistWithCount(row as Record<string, unknown>),
  );
}

export async function getAdminArtist(
  id: string,
): Promise<ArtistWithCount | null> {
  if (demoMode) return DEMO_ARTISTS.find((artist) => artist.id === id) ?? null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artists")
    .select("*, songs(count)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return toArtistWithCount(data as Record<string, unknown>);
}

export async function getArtistOptions(): Promise<
  Array<Pick<Artist, "id" | "name">>
> {
  if (demoMode) {
    return [...DEMO_ARTISTS]
      .sort((a, b) => a.name.localeCompare(b.name, "fr"))
      .map((artist) => ({ id: artist.id, name: artist.name }));
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artists")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
  }));
}

export type AdminSongFilters = {
  q?: string;
  artistId?: string;
  page?: number;
  pageSize?: number;
};

export type AdminSongPage = {
  songs: SongWithArtist[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export async function getAdminSongs(
  filters: AdminSongFilters = {},
): Promise<AdminSongPage> {
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const pageSize = Math.min(50, Math.max(5, Math.floor(filters.pageSize ?? 15)));
  const q = sanitizeSearchTerm(filters.q);
  const artistId = filters.artistId?.trim() || undefined;

  if (demoMode) {
    return demoSongPage({ ...filters, q, artistId, page, pageSize });
  }

  const supabase = await createClient();
  let query = supabase
    .from("songs")
    .select("*, artist:artists(id,name,slug,image_url)", { count: "exact" });

  if (q) query = query.ilike("title", `%${q}%`);
  if (artistId) query = query.eq("artist_id", artistId);

  const from = (page - 1) * pageSize;
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) throw new Error(error.message);

  const total = count ?? 0;
  return {
    songs: (data ?? []).map((row) =>
      normalizeSongWithArtist(row as Record<string, unknown>),
    ),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminSong(
  id: string,
): Promise<SongWithArtist | null> {
  if (demoMode) return DEMO_SONGS.find((song) => song.id === id) ?? null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("songs")
    .select("*, artist:artists(id,name,slug,image_url)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return normalizeSongWithArtist(data as Record<string, unknown>);
}

export async function getAdminSettings(): Promise<Settings> {
  if (demoMode) return DEMO_SETTINGS;
  return getSettings();
}
