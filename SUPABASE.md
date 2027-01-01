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
