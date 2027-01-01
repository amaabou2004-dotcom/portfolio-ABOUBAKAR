# Supabase — base de données du portfolio

Le formulaire de contact du site (`#contact-form`) enregistre chaque message
dans **Supabase** (PostgreSQL) via l'API REST, au lieu d'ouvrir le logiciel
de messagerie du visiteur.

## Projet

- Référence : `suuchdahpftxwbvwhbyq`
- URL API : `https://suuchdahpftxwbvwhbyq.supabase.co`
- Table : `public.contact_messages` (migration :
  `supabase/migrations/20270101_create_portfolio_contact_messages.sql`)

## Colonnes

| Colonne    | Type        | Description                                   |
|------------|-------------|-----------------------------------------------|
| `id`       | uuid        | Identifiant (généré automatiquement)          |
| `name`     | text        | Nom ou organisation (≥ 2 caractères)          |
| `email`    | text        | E-mail du visiteur (format vérifié)           |
| `subject`  | text        | `site-vitrine`, `boutique`, `gestion`, `automatisation`, `autre` |
| `message`  | text        | Message (20 à 2000 caractères)                |
| `locale`   | text        | Langue du site au moment de l'envoi (`fr`/`en`) |
| `page_url` | text        | Page d'où le message a été envoyé             |
| `status`   | text        | `new` → `read` → `replied` / `archived`       |
| `created_at` | timestamptz | Date d'envoi (automatique)                  |

## Sécurité

- **Row Level Security activée.**
- Le site utilise uniquement la clé publique **publishable**
  (`src/content.js` → `supabaseAnonKey`). Elle ne permet que l'**insertion**
  d'un message : aucun visiteur ne peut lire les messages depuis le site.
- ⚠️ Ne jamais mettre la clé **secret / service_role** dans le site ou le
  dépôt GitHub : elle donne un accès complet et contourne la sécurité.

## Lire les messages reçus

1. Ouvrir le dashboard Supabase du projet `suuchdahpftxwbvwhbyq`.
2. Menu **Table Editor** → table `contact_messages`.
3. Passer la colonne `status` à `read` / `replied` au fil des réponses.

Ou en SQL :

```sql
select created_at, name, email, subject, status, left(message, 120) as message
from public.contact_messages
order by created_at desc;
```

## Côté site

- `src/content.js` : `supabaseUrl`, `supabaseAnonKey`, `supabaseTable`.
- `src/supabase.js` : `submitContactMessage()` (POST REST, timeout géré par
  le formulaire). Si l'envoi échoue, le texte du visiteur reste dans le
  formulaire et le bouton « Copier le message » reste disponible.
- `src/contact.js` : essaie Supabase d'abord, puis l'ancien endpoint
  (`formEndpoint`, vide par défaut), puis le repli e-mail (`mailto:`).

---

## Espace admin (page `admin.html`)

- Accès : **double-clic sur le logo** du site public, ou directement `/admin.html`.
- Le mot de passe est vérifié **côté serveur** par la fonction Edge
  `portfolio-admin` (secret Supabase `ADMIN_PASSWORD`) : il n'apparaît ni
  dans le code du site, ni dans ce dépôt. Le changer : Supabase →
  Edge Functions → `portfolio-admin` → secrets, ou demandez une mise à jour.
- Elle permet de : voir les demandes de `contact_messages` (statut
  `new`/`read`/`replied`/`archived`, modification, suppression, réponse
  e-mail en un clic) et d'éditer le contenu du site.

## Table `site_content` — contenu éditable du site

| Clé | Contenu |
|---|---|
| `i18n_overrides` | `{ fr: { "cle": "texte" }, en: { ... } }` — remplace les textes du site |
| `contact_config` | `{ email, whatsapp, github, linkedin }` — coordonnées publiques |
| `project_links` | `{ excellence, saint-graal, alffa, global, stokari, crm }` — URLs des boutons projets |

- Lecture publique (`anon` SELECT, RLS) : au chargement, `src/overrides.js`
  applique ces valeurs par-dessus le contenu intégré au code. Si Supabase
  est injoignable, le site garde son contenu d'origine.
- Écriture uniquement via la fonction Edge admin (service_role), jamais
  depuis le navigateur avec une clé publique.
- Migration : `supabase/migrations/20270102_create_portfolio_site_content.sql`,
  fonction : `supabase/functions/portfolio-admin/index.ts`.
