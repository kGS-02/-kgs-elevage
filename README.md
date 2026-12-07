# KGS ÉLEVAGE

Marketplace de l’élevage pour le Sénégal. Next.js (App Router), TypeScript, Tailwind, Supabase (PostgreSQL, Auth, Storage, RLS).

## Mise en route (faisable depuis un téléphone)
1. **Supabase** : créer un projet, ouvrir SQL Editor, coller `supabase/migrations/001_kgs_elevage_schema.sql`, Run.
2. Supabase > Authentication > Providers > Email : désactiver « Confirm email » (connexion par téléphone via un e-mail technique).
3. Supabase > Project Settings > API : copier « Project URL » et la clé « anon public ».
4. **Premier administrateur** : Authentication > Users > Add user (e-mail, mot de passe fort, Auto confirm), puis dans SQL Editor :
   `insert into public.user_roles (user_id, role) select id, 'admin' from auth.users where email = 'VOTRE_EMAIL';`
   Connexion sur `/connexion` avec cet e-mail, puis `/admin`.
5. **Vercel** : importer le dépôt GitHub, renseigner les variables de `.env.example` (au minimum URL, clé anon, adresse du site), Deploy.
6. **Données** : dans `/admin` > Géographie, importer les départements et communes depuis une source officielle (ANSD), un nom par ligne. Ajouter une photo libre de droits dans `public/hero.jpg`.

## Réglages utiles
- Validation des annonces avant publication : table `site_settings`, clé `require_listing_approval` (`'true'` en production).
- Monétisation : gratuite au départ ; tarifs dans la table `offers` ; paiements confirmés à la main dans `/admin` (sponsoriser une annonce).

## Architecture
- `app/` pages (accueil, `annonces`, `boutique`, `vendre`, `compte`, `admin`, `signaler`, pages légales).
- `components/` composants réutilisables ; `components/admin/` onglets du back-office.
- `lib/` clients Supabase (navigateur et serveur), formats, téléphone (+221), images, favoris.
- `supabase/migrations/` schéma, politiques RLS, stockage, données initiales.

## Sécurité
- Rôle administrateur : uniquement la table `user_roles` (aucune écriture via l’API publique).
- Politiques RLS sur toutes les tables ; déclencheurs qui empêchent un vendeur de se valider lui-même, de changer son offre ou son statut.
- Photos : 5 Mo max, JPEG/PNG/WebP, dossier propre à chaque utilisateur.
- Seules la clé `anon` est utilisée côté site. Ne jamais publier la clé `service_role`.
- Les gardes d’affichage des pages (`/vendre`, `/compte`, `/admin`) sont côté navigateur : la vraie protection est dans les règles RLS.

## Reste à faire
Paiements Wave et Orange Money (API officielles), « Autour de moi », demandes de renseignements, recherches récentes, logo et photos de boutique, modification des photos d’une annonce, relecture juridique des pages légales.

## Supabase : droits d'accès à l'API (depuis le 30 octobre 2026)
Supabase n'expose plus automatiquement les nouvelles tables. Après `001`, exécuter aussi `supabase/migrations/002_droits_api_et_quartier.sql` (droits table par table + champ « Quartier ou localité »).

## Mot de passe oublié
Exécuter `supabase/migrations/003_demandes_mot_de_passe.sql`. Ajouter dans Vercel la variable serveur `SUPABASE_SECRET_KEY` (Supabase > Project Settings > API Keys > Secret keys). Les demandes arrivent dans `/admin` > Mots de passe : confirmer sur WhatsApp, puis « Réinitialiser » crée un mot de passe provisoire à envoyer à l'utilisateur.

## Bannière des espèces (accueil)
Composant `components/SpeciesBanner.tsx`, photos optimisées dans `public/banner/` (WebP). Pour changer une photo : remplacer le fichier du même nom, ou modifier la liste `PANELS`. S'assurer d'avoir les droits d'utilisation de chaque photo.
