-- ============================================================================
-- Données initiales (facultatif mais recommandé pour démarrer)
-- Les 10 artistes de démonstration, sans chanson ni fichier inventé.
-- Exécuter après les migrations. Ré-exécutable sans écraser les modifications.
-- ============================================================================

insert into public.artists (name, slug, description, display_order, image_url) values
  ('Oum Kalthoum', 'oum-kalthoum', 'Voix emblématique de la chanson arabe, surnommée « l’Astre de l’Orient ». Sa présence continue d’accompagner les grandes soirées de chant.', 1, '/artist-images/b-modele-unif.webp'),
  ('Melhem Barakat', 'melhem-barakat', 'Compositeur et chanteur libanais, figure majeure de la chanson arabe, connu pour la richesse de ses mélodies.', 2, '/artist-images/melhem-barakat.webp'),
  ('Abdel Halim Hafez', 'abdel-halim-hafez', 'Interprète égyptien au timbre chaleureux, icône de la chanson romantique arabe.', 3, null),
  ('Warda', 'warda', 'Chanteuse algérienne d’expression arabe, célèbre pour la puissance et la noblesse de sa voix.', 4, null),
  ('Fairuz', 'fairuz', 'Voix du Liban et muse de la famille Rahbani, dont le répertoire traverse les générations.', 5, null),
  ('Sabah Fakhri', 'sabah-fakhri', 'Maître syrien du mouwachah et du qudud halabi, gardien d’un patrimoine musical raffiné.', 6, null),
  ('Mohamed Abdel Wahab', 'mohamed-abdel-wahab', 'Compositeur et chanteur égyptien majeur du XXe siècle, à l’origine de nombreuses œuvres fondatrices.', 7, null),
  ('Farid El Atrache', 'farid-el-atrache', 'Chanteur, compositeur et virtuose du oud, voix incontournable de la chanson arabe.', 8, null),
  ('Najat Al Saghira', 'najat-al-saghira', 'Chanteuse égyptienne à la voix douce, associée aux grands films et aux mélodies romantiques.', 9, null),
  ('Majida El Roumi', 'majida-el-roumi', 'Chanteuse libanaise à la voix lyrique, interprète de grands hymnes dédiés à Beyrouth et au Liban.', 10, null)
on conflict (slug) do nothing;

update public.settings
set club_name = 'رستوميات',
    tagline = 'Bibliothèque musicale',
    site_description = 'Retrouvez vos artistes et leurs chansons préférées.'
where id = 1;
