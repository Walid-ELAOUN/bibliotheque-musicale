# Bibliothèque musicale du club

Application web mobile-first pour la bibliothèque musicale d'un club de chant.
Les membres scannent un QR Code, parcourent les artistes, ouvrent une chanson et
lisent les paroles dans un lecteur PDF intégré — **sans compte, sans
téléchargement**. Les administrateurs gèrent artistes, chansons, fichiers PDF,
photos et identité du club depuis un espace protégé.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Démarrage rapide (mode démonstration)](#démarrage-rapide-mode-démonstration)
- [Configuration Supabase](#configuration-supabase)
- [Premier administrateur](#premier-administrateur)
- [Variables d'environnement](#variables-denvironnement)
- [Utilisation de l'administration](#utilisation-de-ladministration)
- [QR Code et affiche](#qr-code-et-affiche)
- [Déploiement Vercel](#déploiement-vercel)
- [Sécurité et RLS](#sécurité-et-rls)
- [Structure du projet](#structure-du-projet)
- [Scripts](#scripts)
- [Limites connues et dépannage](#limites-connues-et-dépannage)

---

## Fonctionnalités

### Espace public

- Page d'accueil éditoriale : héro « Bibliothèque musicale », recherche
  globale, artistes, dernières chansons, chansons les plus consultées.
- Cartes d'artistes avec portrait, nom et nombre de chansons.
- Page artiste `/artistes/[slug]` : recherche dans son répertoire, tri
  alphabétique, retour à l'accueil.
- Page chanson `/chansons/[slug]` : lecteur PDF intégré (navigation par page,
  zoom, plein écran, gestes tactiles, adaptation mobile), chansons du même
  artiste, bouton favori local.
- Recherche globale `/recherche`, favoris locaux `/favoris` (localStorage,
  aucun compte membre), page QR `/qr`.
- Compteur de consultations sans double comptage : cookie httpOnly + stockage
  de session côté navigateur + fonction SQL atomique.
- Métadonnées dynamiques, 404 et pages d'erreur soignées, images optimisées
  via `next/image`, URL propres et translittérées (arabe → latin).
- Bandeau explicite lorsque l'application tourne sans Supabase (mode
  démonstration).

### Espace administrateur `/admin`

- Connexion Supabase Auth, protection de la route et vérification du rôle
  `admin` côté serveur (jamais uniquement côté client).
- Tableau de bord : nombre d'artistes, de chansons, total des consultations,
  dernières chansons, derniers artistes, chansons les plus consultées.
- CRUD complet des artistes : nom, description, ordre d'affichage, portrait,
  suppression avec confirmation et nettoyage des fichiers associés.
- CRUD complet des chansons : association à un artiste, titre, ordre, PDF,
  remplacement du PDF, recherche par titre, filtre par artiste, pagination,
  suppression avec confirmation.
- Formulaire d'ajout avec barre de progression d'upload et bouton
  « Enregistrer et ajouter une autre » pour traiter tout un répertoire.
- Paramètres du club : nom, sous-titre, description, adresse publique, logo.
- Atelier QR Code dans l'administration, avec les mêmes exports que la page
  publique.
- Aucune modification de code ni redéploiement n'est nécessaire pour publier
  du contenu.

---

## Stack technique

| Élément | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions, `proxy.ts`) |
| Langage | TypeScript strict |
| UI | Tailwind CSS 4, composants maison, `lucide-react`, `sonner` |
| Base de données | Supabase PostgreSQL + RLS |
| Authentification | Supabase Auth (e-mail + mot de passe) |
| Stockage | Supabase Storage (`artist-images`, `song-pdfs`) |
| Lecteur PDF | `react-pdf` / PDF.js |
| QR | `qrcode` + génération d'affiche canvas A4 300 dpi |
| Validation | Zod |
| Hébergement | Vercel (recommandé) |

Le rendu public est dynamique (`force-dynamic`) afin que les ajouts depuis
l'administration soient visibles immédiatement ; les Server Actions
revalident le layout public après chaque mutation.

---

## Démarrage rapide (mode démonstration)

Prérequis : **Node.js 20.9+** (testé avec Node 22) et npm.

```bash
npm install
npm run dev
```

Ouvrir <http://localhost:3000>.

Sans fichier `.env.local`, l'application bascule automatiquement en **mode
démonstration** :

- 10 artistes et 27 chansons fictives sont affichés ;
- le PDF de démonstration ne contient **aucune parole réelle** ;
- un bandeau doré signale clairement le mode démonstration ;
- l'administration est désactivée et la page de connexion explique la
  configuration à effectuer.

C'est volontaire : aucun fichier de paroles protégé par des droits n'est
fourni avec le projet. Les vrais PDF doivent être importés par
l'administrateur du club.

Commandes utiles :

```bash
npm run typecheck   # vérification TypeScript
npm run build       # build de production
npm run start       # serveur de production après build
npm run pdf:demo    # régénère public/demo/paroles-demo.pdf
```

---

## Configuration Supabase

### 1. Créer le projet

1. Créer un projet sur <https://supabase.com>.
2. Récupérer dans **Project Settings → API** :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement)

### 2. Appliquer les migrations

Deux migrations se trouvent dans `supabase/migrations/` :

- `0001_init.sql` : tables, index, triggers de slugs, profils, RPC, RLS.
- `0002_storage.sql` : buckets Storage et politiques d'accès.

**Option A — SQL Editor (le plus simple)**

Ouvrir le SQL Editor de Supabase et exécuter, dans l'ordre :

1. le contenu de `supabase/migrations/0001_init.sql` ;
2. le contenu de `supabase/migrations/0002_storage.sql` ;
3. éventuellement `supabase/seed.sql` pour créer les 10 artistes de départ
   (sans chanson ni fichier).

**Option B — CLI Supabase**

```bash
supabase login
supabase link --project-ref <reference-du-projet>
supabase db push
```

Puis exécuter `supabase/seed.sql` dans le SQL Editor si souhaité (`db push`
n'exécute pas le seed sur un projet distant).

### 3. Créer les fichiers `.env.local`

Copier `.env.example` vers `.env.local` et renseigner les valeurs :

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Redémarrer `npm run dev`. Le bandeau de démonstration disparaît dès que
Supabase est configuré.

### 4. Buckets Storage

`0002_storage.sql` crée automatiquement :

| Bucket | Lecture | Écriture | Limite | Types |
| --- | --- | --- | --- | --- |
| `artist-images` | publique | admin uniquement | 5 Mo | JPEG, PNG, WebP |
| `song-pdfs` | publique | admin uniquement | 25 Mo | PDF |

Les fichiers sont rangés dans `artists/…`, `branding/…` (logo) et `songs/…`.
L'application vérifie le type MIME, l'extension et la taille **avant** l'upload,
et les politiques Storage revérifient le rôle `admin` côté Supabase.

Si vous créez les buckets manuellement, conservez les mêmes identifiants et
appliquez les politiques de `0002_storage.sql`.

---

## Premier administrateur

L'application n'a **aucun mot de passe par défaut**. Le premier compte se crée
dans Supabase :

1. **Authentication → Users → Add user**.
   Renseigner un e-mail et un mot de passe, puis confirmer l'utilisateur
   (ou désactiver temporairement la confirmation d'e-mail pour ce compte).
2. Le trigger `handle_new_user` crée automatiquement un profil avec le rôle
   `member`.
3. Promouvoir ce compte en administrateur dans le SQL Editor :

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'admin@votre-club.fr'
);
```

Si le profil n'existe pas (compte créé avant les migrations) :

```sql
insert into public.profiles (id, role)
select id, 'admin' from auth.users where email = 'admin@votre-club.fr'
on conflict (id) do update set role = 'admin';
```

4. Se connecter sur `/admin/login` avec cet e-mail et ce mot de passe.

> Le rôle est attribué **uniquement en SQL** : aucune politique RLS n'autorise
> un utilisateur à modifier son propre rôle depuis l'application.

### Créer d'autres administrateurs

Créer chaque compte dans **Authentication → Users**, puis exécuter la même
requête `update` avec l'e-mail correspondant. Les autres membres n'ont pas
besoin de compte : l'espace public est entièrement anonyme.

---

## Variables d'environnement

| Variable | Portée | Obligatoire | Rôle |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | client + serveur | oui (hors démo) | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + serveur | oui (hors démo) | Clé publique, protégée par RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | serveur uniquement | recommandé | Suppression Storage de fichiers remplacés/orphelins |
| `NEXT_PUBLIC_SITE_URL` | client + serveur | recommandé | URL canonique, métadonnées, QR Code |

Règles :

- Ne **jamais** préfixer la clé service role avec `NEXT_PUBLIC_`.
- Ne jamais commiter `.env.local` (déjà ignoré par `.gitignore`).
- En Vercel, définir ces variables séparément pour **Production**,
  **Preview** et **Development**.
- L'application fonctionne sans clé service role, mais les anciens fichiers
  Storage remplacés ne pourront pas être supprimés automatiquement.

---

## Utilisation de l'administration

### Ajouter un artiste

`/admin/artistes/nouveau` : nom, description, ordre d'affichage, portrait
optionnel. Le slug public est généré automatiquement (translittération arabe →
latin) et rendu unique par un trigger SQL (`-2`, `-3`… en cas de doublon).

### Ajouter des chansons

`/admin/chansons/nouvelle` :

1. choisir l'artiste ;
2. saisir le titre ;
3. joindre le PDF (obligatoire à la création) ;
4. enregistrer.

Le bouton **« Enregistrer et ajouter une autre »** conserve l'artiste
sélectionné, vide le titre et le PDF, puis remet le focus sur le titre. Pratique
pour importer un répertoire entier. La barre de progression reflète l'upload
direct navigateur → Supabase Storage.

### Modifier / supprimer

- Les listes `/admin/artistes` et `/admin/chansons` proposent recherche,
  filtres, pagination (chansons) et actions.
- La suppression demande toujours une confirmation explicite.
- Supprimer un artiste supprime ses chansons en cascade, puis nettoie les PDF
  et l'image associés dans Storage (via la clé service role).
- Remplacer un PDF ou une image supprime l'ancien fichier après la mise à jour
  en base. Un échec de nettoyage est signalé comme avertissement, sans annuler
  l'opération en base.

### Paramètres

`/admin/parametres` permet de modifier sans redéploiement :

- le nom du club et le sous-titre (en-tête, pied de page, métadonnées) ;
- la description SEO ;
- l'adresse publique utilisée pour le QR Code ;
- le logo du club (stocké dans `artist-images/branding/`).

---

## QR Code et affiche

Deux accès :

- **Public** : `/qr` — page consultable par tous, pratique pendant les
  répétitions.
- **Administration** : `/admin/qr` — même atelier, dans l'espace protégé.

Fonctions :

- QR Code encodant l'adresse publique du club (paramètre `public_url`, sinon
  `NEXT_PUBLIC_SITE_URL`, sinon l'origine du site) ;
- téléchargement PNG haute résolution (2048 px) ;
- affiche A4 prête à imprimer, générée en canvas à **300 dpi**
  (2480 × 3508 px), avec logo/nom du club et mention arabe ;
- impression directe : la feuille A4 est la seule chose imprimée (en-tête,
  pied de page et navigation sont masqués via CSS `@media print`).

Le QR Code pointe vers la page d'accueil : il reste valable quand de nouveaux
artistes ou chansons sont ajoutés. Il n'a pas besoin d'être régénéré à chaque
publication.

---

## Déploiement Vercel

### Depuis GitHub

1. Pousser le projet sur un dépôt GitHub.
2. Sur Vercel : **Add New → Project**, importer le dépôt.
3. Framework détecté : **Next.js**. Laisser les commandes par défaut.
   - Install : `npm install` (le `postinstall` copie les assets PDF.js dans
     `public/pdfjs/`).
   - Build : `npm run build`.
4. Ajouter les variables d'environnement (voir tableau ci-dessus) pour
   **Production**, **Preview** et **Development**.
5. Déployer.

### Valeurs recommandées par environnement

| Environnement | `NEXT_PUBLIC_SITE_URL` |
| --- | --- |
| Production | `https://votre-domaine.com` |
| Preview | l'URL de la branche Vercel, ou laisser vide |
| Development | `http://localhost:3000` |

Après le premier déploiement, mettre à jour `NEXT_PUBLIC_SITE_URL` et/ou le champ
« adresse publique » des paramètres avec l'URL finale, puis régénérer le QR Code
si nécessaire.

### Authentification Supabase en production

Dans **Authentication → URL Configuration** :

- `Site URL` : l'URL de production ;
- ajouter les URL Vercel de préversion dans `Redirect URLs` si vous utilisez
  d'autres flux d'authentification.

La connexion actuelle utilise e-mail + mot de passe, sans lien magique : les
redirections supplémentaires ne sont donc pas indispensables, mais elles
évitent les erreurs si vous ajoutez plus tard la récupération de mot de passe.

### Note importante : PDF et limite Vercel

Les réponses des fonctions Vercel sont limitées à environ **4 Mo**. Pour
conserver des en-têtes `Content-Type: application/pdf` et
`Content-Disposition: inline` sur tous les fichiers :

- les PDF **≤ 4 Mo** sont servis par la route same-origin `/api/pdf/[id]`
  (avec support `Range`) ;
- les PDF **> 4 Mo** sont redirigés (307) vers l'URL publique Supabase. PDF.js
  les charge et les affiche toujours dans le lecteur intégré, sans forcer le
  téléchargement.

Le bucket `song-pdfs` accepte jusqu'à 25 Mo. Les fichiers restent publics en
lecture (nécessaire au fonctionnement anonyme) ; les écritures sont protégées
par RLS et par le rôle administrateur.

---

## Sécurité et RLS

- **RLS activée** sur `artists`, `songs`, `profiles`, `settings`.
- Lecture publique des artistes, chansons et paramètres.
- Écriture réservée aux utilisateurs authentifiés dont
  `profiles.role = 'admin'`, vérifié en base par `public.is_admin()`.
- `profiles` : chaque utilisateur lit son propre profil ; les admins lisent
  tous les profils ; aucune écriture client n'est autorisée.
- Storage : lecture publique, insertion/mise à jour/suppression réservées aux
  admins via les politiques Supabase.
- Protection en profondeur de `/admin` :
  1. le `proxy.ts` redirige les visiteurs non connectés ;
  2. le layout vérifie la session et le rôle ;
  3. **chaque Server Action** appelle `assertAdmin()` avant toute écriture.
- Pas de `.or()` PostgREST interpolé dans la recherche publique : deux requêtes
  séparées évitent les injections de syntaxe.
- Validation Zod systématique des entrées, validation MIME/extension/taille des
  fichiers.
- La clé service role n'est utilisée que dans du code `server-only`, pour les
  suppressions Storage.
- En-têtes de sécurité dans `next.config.ts` (`nosniff`, `Referrer-Policy`,
  `Permissions-Policy`, `X-Frame-Options`).

### Schéma de données

- `artists` : `id`, `name`, `slug` unique, `image_url`, `description`,
  `display_order`, `created_at`, `updated_at`.
- `songs` : `id`, `artist_id` (cascade), `title`, `slug` unique, `pdf_path`,
  `pdf_original_name`, `views_count`, `display_order`, `created_at`,
  `updated_at`.
- `profiles` : `id` (référence `auth.users`), `role` (`admin` | `member`),
  `created_at`.
- `settings` : ligne unique `id = 1` (`club_name`, `tagline`,
  `site_description`, `public_url`, `logo_url`, `updated_at`).

Fonctions SQL : `slugify`, `ensure_artist_slug`, `ensure_song_slug`,
`set_updated_at`, `handle_new_user`, `is_admin`, `increment_song_views`,
`get_library_stats`.

---

## Structure du projet

```text
app/
  (public)/                 # Site public (layout avec en-tête/pied de page)
    page.tsx                # Accueil
    artistes/               # Liste et page artiste
    chansons/[slug]/        # Page chanson + lecteur PDF
    recherche/              # Recherche globale
    favoris/                # Favoris locaux
    qr/                      # QR Code public
  admin/
    actions/                # Server Actions (auth, artistes, chansons, paramètres)
    login/                  # Connexion (hors layout protégé)
    (dashboard)/            # Espace protégé + shell d'administration
  api/
    pdf/[id]/               # Proxy PDF inline + Range
    songs/[id]/view/        # Compteur de consultations
  layout.tsx                # Polices, métadonnées, Toaster
  globals.css               # Charte graphique, styles PDF et impression
components/
  admin/                    # Shell, formulaires, tableaux, confirmations
  public/                   # Cartes, lecteur PDF, recherche, QR, favoris
  ui/                       # Button, Field, Badge, EmptyState
lib/
  admin-data.ts             # Requêtes de l'administration
  data.ts                   # Requêtes publiques + mode démonstration
  demo-data.ts              # Jeu de données fictif (aucune parole réelle)
  auth.ts                   # Session admin et garde-fous serveur
  storage.ts                # Chemins/URLs Storage, suppressions
  upload-client.ts          # Upload direct + progression XHR
  validation.ts             # Schémas Zod
  supabase/                 # Clients navigateur/serveur/public/admin/proxy
  qr-poster.ts              # Génération de l'affiche A4
supabase/
  migrations/               # Schéma, triggers, RLS, Storage
  seed.sql                  # 10 artistes de départ (sans paroles)
public/
  demo/paroles-demo.pdf     # PDF de démonstration sans paroles
  pdfjs/                    # Worker, cmaps, polices, wasm (postinstall)
proxy.ts                    # Protection optimiste de /admin (Next 16)
```

---

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Serveur de développement Next.js |
| `npm run build` | Build de production |
| `npm run start` | Démarre le build de production |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run postinstall` | Copie les assets PDF.js dans `public/pdfjs` |
| `npm run pdf:demo` | Régénère le PDF de démonstration |

---

## Limites connues et dépannage

### « Mode démonstration » alors que Supabase est configuré

- Vérifier que `.env.local` contient bien `NEXT_PUBLIC_SUPABASE_URL` **et**
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` (les deux sont nécessaires), sans espaces.
- Redémarrer le serveur après modification des variables.
- Sur Vercel, vérifier que les variables sont définies pour l'environnement
  courant, puis redéployer.

### « Adresse e-mail ou mot de passe incorrect »

- Le compte doit exister dans **Authentication → Users**.
- Si la confirmation d'e-mail est activée, confirmer l'utilisateur ou
  désactiver la confirmation pour ce compte.
- Le mot de passe est géré par Supabase Auth, pas par l'application.

### « Accès refusé » après connexion

Le compte est authentifié mais `profiles.role` vaut `member` (ou le profil
n'existe pas). Exécuter la requête de promotion SQL ci-dessus, puis se
déconnecter/reconnecter.

### Les images d'artistes ne s'affichent pas

`next.config.ts` autorise les URL Supabase `https://**.supabase.co/storage/v1/object/public/**`.
Si vous utilisez un domaine Supabase personnalisé, ajoutez-le dans
`images.remotePatterns`.

### Le PDF ne s'ouvre pas

- Vérifier que le fichier existe dans le bucket `song-pdfs` et que
  `songs.pdf_path` correspond au chemin Storage (ex. `songs/1234-abcd.pdf`).
- Vérifier les politiques Storage de `0002_storage.sql`.
- Un PDF de plus de 4 Mo est redirigé vers l'URL publique Supabase : c'est
  normal, le lecteur l'affiche quand même.
- En mode démonstration, le PDF est servi depuis `/demo/paroles-demo.pdf` et ne
  contient volontairement aucune parole.

### Le QR Code encode `localhost`

Renseigner `NEXT_PUBLIC_SITE_URL` **ou** le champ « adresse publique » dans
`/admin/parametres` avec l'URL de production, puis régénérer l'affiche.

### Les favoris ne suivent pas d'un appareil à l'autre

Les favoris sont stockés dans le `localStorage` du navigateur : ils sont propres
à chaque appareil et ne nécessitent aucun compte. C'est un choix assumé pour
l'usage anonyme du club.

### Droits sur les paroles

Le projet ne fournit **aucune parole réelle**. Les administrateurs sont
responsables des fichiers PDF qu'ils importent et doivent disposer des droits
nécessaires pour les diffuser au sein du club.
