import type { ArtistWithCount, Settings, SongWithArtist } from "@/lib/types";

const CLUB_NAME = "رستوميات";

const ARTIST_SEED: Array<{
  name: string;
  slug: string;
  description: string;
}> = [
  {
    name: "Oum Kalthoum",
    slug: "oum-kalthoum",
    description:
      "Voix emblématique de la chanson arabe, surnommée « l’Astre de l’Orient ». Sa présence continue d’accompagner les grandes soirées de chant.",
  },
  {
    name: "Melhem Barakat",
    slug: "melhem-barakat",
    description:
      "Compositeur et chanteur libanais, figure majeure de la chanson arabe, connu pour la richesse de ses mélodies.",
  },
  {
    name: "Abdel Halim Hafez",
    slug: "abdel-halim-hafez",
    description:
      "Interprète égyptien au timbre chaleureux, icône de la chanson romantique arabe.",
  },
  {
    name: "Warda",
    slug: "warda",
    description:
      "Chanteuse algérienne d’expression arabe, célèbre pour la puissance et la noblesse de sa voix.",
  },
  {
    name: "Fairuz",
    slug: "fairuz",
    description:
      "Voix du Liban et muse de la famille Rahbani, dont le répertoire traverse les générations.",
  },
  {
    name: "Sabah Fakhri",
    slug: "sabah-fakhri",
    description:
      "Maître syrien du mouwachah et du qudud halabi, gardien d’un patrimoine musical raffiné.",
  },
  {
    name: "Mohamed Abdel Wahab",
    slug: "mohamed-abdel-wahab",
    description:
      "Compositeur et chanteur égyptien majeur du XXe siècle, à l’origine de nombreuses œuvres fondatrices.",
  },
  {
    name: "Farid El Atrache",
    slug: "farid-el-atrache",
    description:
      "Chanteur, compositeur et virtuose du oud, voix incontournable de la chanson arabe.",
  },
  {
    name: "Najat Al Saghira",
    slug: "najat-al-saghira",
    description:
      "Chanteuse égyptienne à la voix douce, associée aux grands films et aux mélodies romantiques.",
  },
  {
    name: "Majida El Roumi",
    slug: "majida-el-roumi",
    description:
      "Chanteuse libanaise à la voix lyrique, interprète de grands hymnes dédiés à Beyrouth et au Liban.",
  },
];

const SONG_SEED: Array<{ artist: string; title: string; views: number; daysAgo: number }> = [
  { artist: "oum-kalthoum", title: "Enta Omri", views: 1840, daysAgo: 3 },
  { artist: "oum-kalthoum", title: "Alf Leila Wa Leila", views: 1205, daysAgo: 12 },
  { artist: "oum-kalthoum", title: "Amal Hayati", views: 860, daysAgo: 30 },
  { artist: "oum-kalthoum", title: "Hadeeth Al Rouh", views: 432, daysAgo: 64 },
  { artist: "melhem-barakat", title: "Ya Gheeb", views: 742, daysAgo: 6 },
  { artist: "melhem-barakat", title: "Aatani El Nay", views: 388, daysAgo: 40 },
  { artist: "abdel-halim-hafez", title: "Ahwak", views: 1310, daysAgo: 1 },
  { artist: "abdel-halim-hafez", title: "Sawah", views: 954, daysAgo: 22 },
  { artist: "abdel-halim-hafez", title: "Gana El Hawa", views: 521, daysAgo: 48 },
  { artist: "abdel-halim-hafez", title: "Zay El Hawa", views: 687, daysAgo: 70 },
  { artist: "warda", title: "Batwannes Beek", views: 1104, daysAgo: 4 },
  { artist: "warda", title: "Ya Khsara", views: 309, daysAgo: 55 },
  { artist: "warda", title: "Harramt Ahebbak", views: 466, daysAgo: 90 },
  { artist: "fairuz", title: "Li Beirut", views: 1476, daysAgo: 2 },
  { artist: "fairuz", title: "Habbaytak Bissayf", views: 803, daysAgo: 18 },
  { artist: "fairuz", title: "Nassam Alayna El Hawa", views: 612, daysAgo: 35 },
  { artist: "fairuz", title: "Kifak Inta", views: 498, daysAgo: 80 },
  { artist: "sabah-fakhri", title: "Ya Mal Al Sham", views: 577, daysAgo: 9 },
  { artist: "sabah-fakhri", title: "Qadduka Al Mayyasa", views: 264, daysAgo: 62 },
  { artist: "mohamed-abdel-wahab", title: "Ya Msafer Wahdak", views: 690, daysAgo: 15 },
  { artist: "mohamed-abdel-wahab", title: "El Gondol", views: 341, daysAgo: 44 },
  { artist: "farid-el-atrache", title: "Ya Habibi Ya Gharami", views: 725, daysAgo: 7 },
  { artist: "farid-el-atrache", title: "Ala Fain", views: 287, daysAgo: 58 },
  { artist: "najat-al-saghira", title: "Ana Baashaak", views: 639, daysAgo: 11 },
  { artist: "najat-al-saghira", title: "Ouyoun El Alb", views: 208, daysAgo: 74 },
  { artist: "majida-el-roumi", title: "Beirut Set El Dounia", views: 508, daysAgo: 5 },
  { artist: "majida-el-roumi", title: "Hawa Beirut", views: 198, daysAgo: 66 },
];

const BASE_DATE = new Date("2026-11-20T18:00:00.000Z");

function isoDaysAgo(days: number): string {
  return new Date(BASE_DATE.getTime() - days * 86_400_000).toISOString();
}

const artistId = (index: number) =>
  `a0000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`;

const songId = (index: number) =>
  `b0000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`;

const artistBySlug = new Map(ARTIST_SEED.map((artist, index) => [artist.slug, { ...artist, index }]));

const DEMO_ARTIST_IMAGES: Record<string, string> = {
  "oum-kalthoum": "/artist-images/b-modele-unif.webp",
  "melhem-barakat": "/artist-images/melhem-barakat.webp",
};

export const DEMO_ARTISTS: ArtistWithCount[] = ARTIST_SEED.map((artist, index) => ({
  id: artistId(index),
  name: artist.name,
  slug: artist.slug,
  image_url: DEMO_ARTIST_IMAGES[artist.slug] ?? null,
  description: artist.description,
  display_order: index + 1,
  created_at: isoDaysAgo(120 - index),
  updated_at: isoDaysAgo(120 - index),
  song_count: SONG_SEED.filter((song) => song.artist === artist.slug).length,
}));

export const DEMO_SONGS: SongWithArtist[] = SONG_SEED.map((song, index) => {
  const artist = artistBySlug.get(song.artist);
  if (!artist) throw new Error(`Artiste de démonstration inconnu : ${song.artist}`);

  return {
    id: songId(index),
    artist_id: artistId(artist.index),
    title: song.title,
    slug: `${song.title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/['’]/g, "-")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")}`,
    pdf_path: "/demo/paroles-demo.pdf",
    pdf_original_name: "demonstration-sans-paroles.pdf",
    views_count: song.views,
    display_order: index + 1,
    created_at: isoDaysAgo(song.daysAgo),
    updated_at: isoDaysAgo(song.daysAgo),
    artist: {
      id: artistId(artist.index),
      name: artist.name,
      slug: artist.slug,
      image_url: DEMO_ARTIST_IMAGES[artist.slug] ?? null,
    },
  };
});

export const DEMO_SETTINGS: Settings = {
  id: 1,
  club_name: CLUB_NAME,
  tagline: "Bibliothèque musicale",
  site_description:
    "Retrouvez les artistes et les chansons du club, et feuilletez les paroles directement depuis votre téléphone.",
  public_url: null,
  logo_url: null,
  updated_at: BASE_DATE.toISOString(),
};

export function demoArtistBySlug(slug: string) {
  return DEMO_ARTISTS.find((artist) => artist.slug === slug) ?? null;
}

export function demoSongsByArtist(artistIdValue: string) {
  return DEMO_SONGS.filter((song) => song.artist_id === artistIdValue);
}

export function demoSongBySlug(slug: string) {
  return DEMO_SONGS.find((song) => song.slug === slug) ?? null;
}

export function demoRecentSongs(limit = 6) {
  return [...DEMO_SONGS]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export function demoPopularSongs(limit = 5) {
  return [...DEMO_SONGS]
    .sort((a, b) => b.views_count - a.views_count)
    .slice(0, limit);
}

export function demoSearch(term: string) {
  const needle = term.toLocaleLowerCase("fr");
  const artists = DEMO_ARTISTS.filter(
    (artist) =>
      artist.name.toLocaleLowerCase("fr").includes(needle) ||
      (artist.description ?? "").toLocaleLowerCase("fr").includes(needle),
  );
  const songs = DEMO_SONGS.filter(
    (song) =>
      song.title.toLocaleLowerCase("fr").includes(needle) ||
      (song.artist?.name ?? "").toLocaleLowerCase("fr").includes(needle),
  );
  return { artists, songs };
}
