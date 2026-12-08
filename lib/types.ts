export type Artist = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ArtistWithCount = Artist & {
  song_count: number;
};

export type Song = {
  id: string;
  artist_id: string;
  title: string;
  slug: string;
  pdf_path: string;
  pdf_original_name: string | null;
  views_count: number;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ArtistSummary = Pick<
  Artist,
  "id" | "name" | "slug" | "image_url"
>;

export type SongWithArtist = Song & {
  artist: ArtistSummary | null;
};

export type Profile = {
  id: string;
  role: "admin" | "member";
  created_at: string;
};

export type Settings = {
  id: number;
  club_name: string;
  tagline: string;
  site_description: string | null;
  public_url: string | null;
  logo_url: string | null;
  updated_at: string;
};

export type LibraryStats = {
  artists_count: number;
  songs_count: number;
  views_total: number;
};

export type SearchResults = {
  artists: ArtistWithCount[];
  songs: SongWithArtist[];
};

export type FavoriteSong = {
  id: string;
  title: string;
  slug: string;
  artistName: string;
  artistSlug: string;
};
