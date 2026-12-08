import "server-only";

import { DEFAULT_SETTINGS } from "@/lib/constants";
import {
  DEMO_ARTISTS,
  DEMO_SETTINGS,
  DEMO_SONGS,
  demoArtistBySlug,
  demoPopularSongs,
  demoRecentSongs,
  demoSearch,
  demoSongBySlug,
  demoSongsByArtist,
} from "@/lib/demo-data";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  Artist,
  ArtistSummary,
  ArtistWithCount,
  SearchResults,
  Settings,
  Song,
  SongWithArtist,
} from "@/lib/types";

export const demoMode = !isSupabaseConfigured;

function pickArtist(row: Record<string, unknown>): Artist {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    image_url: (row.image_url as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    display_order: Number(row.display_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function pickSong(row: Record<string, unknown>): Song {
  return {
    id: String(row.id),
    artist_id: String(row.artist_id),
    title: String(row.title),
    slug: String(row.slug),
    pdf_path: String(row.pdf_path),
    pdf_original_name: (row.pdf_original_name as string | null) ?? null,
    views_count: Number(row.views_count ?? 0),
    display_order: Number(row.display_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function pickArtistSummary(value: unknown): ArtistSummary | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (!row.id || !row.name || !row.slug) return null;
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    image_url: (row.image_url as string | null) ?? null,
  };
}

export function normalizeSongWithArtist(row: Record<string, unknown>): SongWithArtist {
  return {
    ...pickSong(row),
    artist: pickArtistSummary(row.artist),
  };
}

export async function getSettings(): Promise<Settings> {
  if (demoMode) return DEMO_SETTINGS;

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return {
        ...DEFAULT_SETTINGS,
        updated_at: new Date().toISOString(),
      };
    }

    return {
      id: 1,
      club_name: String(data.club_name || DEFAULT_SETTINGS.club_name),
      tagline: String(data.tagline || DEFAULT_SETTINGS.tagline),
      site_description:
        (data.site_description as string | null) ?? DEFAULT_SETTINGS.site_description,
      public_url: (data.public_url as string | null) ?? null,
      logo_url: (data.logo_url as string | null) ?? null,
      updated_at: String(data.updated_at ?? new Date().toISOString()),
    };
  } catch {
    return { ...DEFAULT_SETTINGS, updated_at: new Date().toISOString() };
  }
}

export async function getArtists(): Promise<ArtistWithCount[]> {
  if (demoMode) return DEMO_ARTISTS;

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("artists")
    .select("*, songs(count)")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const record = row as Record<string, unknown>;
    const songs = Array.isArray(record.songs) ? record.songs : [];
    const first = songs[0] as { count?: number } | undefined;
    return {
      ...pickArtist(record),
      song_count: Number(first?.count ?? 0),
    };
  });
}

export type ArtistPageData = {
  artist: ArtistWithCount;
  songs: Song[];
};

export async function getArtistPage(slug: string): Promise<ArtistPageData | null> {
  if (demoMode) {
    const artist = demoArtistBySlug(slug);
    if (!artist) return null;
    return {
      artist,
      songs: demoSongsByArtist(artist.id),
    };
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("artists")
    .select("*, songs(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const record = data as Record<string, unknown>;
  const songs = Array.isArray(record.songs)
    ? (record.songs as Record<string, unknown>[]).map(pickSong)
    : [];

  return {
    artist: { ...pickArtist(record), song_count: songs.length },
    songs,
  };
}

export async function getSongPage(slug: string): Promise<SongWithArtist | null> {
  if (demoMode) return demoSongBySlug(slug);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("songs")
    .select("*, artist:artists(id,name,slug,image_url)")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return normalizeSongWithArtist(data as Record<string, unknown>);
}

export async function getOtherSongs(
  artistId: string,
  excludeSongId: string,
  limit = 4,
): Promise<SongWithArtist[]> {
  if (demoMode) {
    return DEMO_SONGS.filter(
      (song) => song.artist_id === artistId && song.id !== excludeSongId,
    )
      .sort((a, b) => b.views_count - a.views_count)
      .slice(0, limit);
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("songs")
    .select("*, artist:artists(id,name,slug,image_url)")
    .eq("artist_id", artistId)
    .neq("id", excludeSongId)
    .order("display_order", { ascending: true })
    .order("title", { ascending: true })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) =>
    normalizeSongWithArtist(row as Record<string, unknown>),
  );
}

export type HomeData = {
  artists: ArtistWithCount[];
  recentSongs: SongWithArtist[];
  popularSongs: SongWithArtist[];
};

export async function getHomeData(): Promise<HomeData> {
  if (demoMode) {
    return {
      artists: DEMO_ARTISTS,
      recentSongs: demoRecentSongs(6),
      popularSongs: demoPopularSongs(5),
    };
  }

  const supabase = createPublicClient();
  const [artists, recent, popular] = await Promise.all([
    getArtists(),
    supabase
      .from("songs")
      .select("*, artist:artists(id,name,slug,image_url)")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("songs")
      .select("*, artist:artists(id,name,slug,image_url)")
      .order("views_count", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  if (recent.error) throw new Error(recent.error.message);
  if (popular.error) throw new Error(popular.error.message);

  return {
    artists,
    recentSongs: (recent.data ?? []).map((row) =>
      normalizeSongWithArtist(row as Record<string, unknown>),
    ),
    popularSongs: (popular.data ?? []).map((row) =>
      normalizeSongWithArtist(row as Record<string, unknown>),
    ),
  };
}

export async function searchLibrary(rawTerm: string): Promise<SearchResults> {
  const term = rawTerm.trim().slice(0, 80);
  if (!term) return { artists: [], songs: [] };
  if (demoMode) return demoSearch(term);

  const supabase = createPublicClient();

  const pattern = `%${term}%`;

  // Pas de filtre `.or()` interpolé : deux requêtes séparées évitent toute
  // injection dans la syntaxe PostgREST.
  const [byNameRes, byDescriptionRes, songsRes] = await Promise.all([
    supabase
      .from("artists")
      .select("*, songs(count)")
      .ilike("name", pattern)
      .order("display_order", { ascending: true })
      .limit(20),
    supabase
      .from("artists")
      .select("*, songs(count)")
      .ilike("description", pattern)
      .order("display_order", { ascending: true })
      .limit(20),
    supabase
      .from("songs")
      .select("*, artist:artists(id,name,slug,image_url)")
      .ilike("title", pattern)
      .order("title", { ascending: true })
      .limit(40),
  ]);

  if (byNameRes.error) throw new Error(byNameRes.error.message);
  if (byDescriptionRes.error) throw new Error(byDescriptionRes.error.message);
  if (songsRes.error) throw new Error(songsRes.error.message);

  const artistsById = new Map<string, ArtistWithCount>();
  [...(byNameRes.data ?? []), ...(byDescriptionRes.data ?? [])].forEach((row) => {
    const record = row as Record<string, unknown>;
    const songs = Array.isArray(record.songs) ? record.songs : [];
    const first = songs[0] as { count?: number } | undefined;
    const artist = {
      ...pickArtist(record),
      song_count: Number(first?.count ?? 0),
    };
    artistsById.set(artist.id, artist);
  });
  const artists = [...artistsById.values()].sort(
    (a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name, "fr"),
  );

  const artistIds = (byNameRes.data ?? []).map((row) => String(row.id));
  let songsByArtistName: Record<string, unknown>[] = [];

  if (artistIds.length > 0) {
    const { data, error } = await supabase
      .from("songs")
      .select("*, artist:artists(id,name,slug,image_url)")
      .in("artist_id", artistIds)
      .order("title", { ascending: true })
      .limit(40);
    if (error) throw new Error(error.message);
    songsByArtistName = (data ?? []) as Record<string, unknown>[];
  }

  const songsMap = new Map<string, SongWithArtist>();
  [...(songsRes.data ?? []), ...songsByArtistName].forEach((row) => {
    const song = normalizeSongWithArtist(row as Record<string, unknown>);
    songsMap.set(song.id, song);
  });

  return {
    artists,
    songs: [...songsMap.values()].sort((a, b) =>
      a.title.localeCompare(b.title, "fr"),
    ),
  };
}

/** URL utilisée par le lecteur PDF : route same-origin avec inline headers. */
export function pdfUrlForSong(song: Pick<Song, "id" | "pdf_path">): string {
  if (song.pdf_path.startsWith("/")) return song.pdf_path;
  return `/api/pdf/${song.id}`;
}
