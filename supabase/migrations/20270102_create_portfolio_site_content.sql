-- Portfolio Aboubakar Labs : contenu éditable du site (espace admin).
-- Projet Supabase : suuchdahpftxwbvwhbyq
-- Appliquée via l'API Supabase (create_migration "create_portfolio_site_content").
--
-- Clés :
--   i18n_overrides  : { fr: { "hero.role": "..." }, en: { ... } } — textes remplacés.
--   contact_config  : { email, whatsapp, github, linkedin } — coordonnées publiques.
--   project_links   : { excellence, saint-graal, alffa, global, stokari, crm } — URLs des boutons.
--
-- Sécurité (Row Level Security) :
--   * anon (site public) : SELECT uniquement (le contenu du site est public).
--   * authenticated : lecture/écriture dashboard.
--   * écriture depuis l'admin : fonction Edge "portfolio-admin" (service_role),
--     après vérification du mot de passe admin côté serveur.

create table public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

comment on table public.site_content is
  'Contenu editable du site portfolio (textes FR/EN, coordonnees, liens projets) via l espace admin. Lecture publique (anon), ecriture reservee a la fonction admin (service role).';

alter table public.site_content enable row level security;

create policy "site_content_public_read"
  on public.site_content for select to anon using (true);

create policy "site_content_authenticated_read"
  on public.site_content for select to authenticated using (true);

create policy "site_content_authenticated_write"
  on public.site_content for all to authenticated using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;

insert into public.site_content (key, value)
values ('i18n_overrides', '{}'::jsonb),
       ('contact_config', '{}'::jsonb),
       ('project_links', '{}'::jsonb)
on conflict (key) do nothing;
