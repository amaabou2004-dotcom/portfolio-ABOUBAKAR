-- Portfolio Aboubakar Labs : messages du formulaire de contact.
-- Projet Supabase : suuchdahpftxwbvwhbyq
-- Appliquée via l'API Supabase (create_migration "create_portfolio_contact_messages").
--
-- Sécurité (Row Level Security) :
--   * anon (visiteurs du site) : INSERT uniquement — aucun SELECT possible.
--   * authenticated / service_role (propriétaire, dashboard) : lecture complète.
-- La clé publique "publishable" côté site ne permet donc jamais de lire les messages.

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) >= 2 and char_length(name) <= 100),
  email text not null check (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' and char_length(email) <= 160),
  subject text not null check (subject in ('site-vitrine', 'boutique', 'gestion', 'automatisation', 'autre')),
  message text not null check (char_length(btrim(message)) >= 20 and char_length(message) <= 2000),
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  page_url text,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

comment on table public.contact_messages is
  'Messages envoyes via le formulaire de contact du portfolio Aboubakar Labs. Lecture reservee au proprietaire (dashboard / service role).';

create index contact_messages_created_at_idx
  on public.contact_messages (created_at desc);
create index contact_messages_status_idx
  on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;

create policy "contact_messages_public_insert"
  on public.contact_messages for insert to anon
  with check (status = 'new');

create policy "contact_messages_authenticated_read"
  on public.contact_messages for select to authenticated
  using (true);

create policy "contact_messages_authenticated_update"
  on public.contact_messages for update to authenticated
  using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant insert on public.contact_messages to anon;
grant select, insert, update, delete on public.contact_messages to authenticated;
