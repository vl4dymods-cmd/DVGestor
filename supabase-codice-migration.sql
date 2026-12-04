alter table public.vehicle_models add column if not exists model_year smallint;

drop index if exists public.vehicle_models_name_unique;
create unique index if not exists vehicle_models_name_year_unique
  on public.vehicle_models (workspace_id, brand_id, lower(name), coalesce(model_year, 0));

create table if not exists public.codice_cards (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  brand_name text not null check (length(trim(brand_name)) between 1 and 60),
  model_name text not null check (length(trim(model_name)) between 1 and 60),
  model_year smallint not null check (model_year between 1886 and 2200),
  entries jsonb not null default '[]'::jsonb,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id)
);

create index if not exists codice_cards_workspace_lookup_idx
  on public.codice_cards (workspace_id, lower(brand_name), lower(model_name), model_year);

create unique index if not exists codice_cards_unique_year_idx
  on public.codice_cards (workspace_id, lower(brand_name), lower(model_name), model_year);

alter table public.codice_cards enable row level security;

drop policy if exists "Members can view workspace codice cards" on public.codice_cards;
create policy "Members can view workspace codice cards"
  on public.codice_cards for select to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can add workspace codice cards" on public.codice_cards;
create policy "Members can add workspace codice cards"
  on public.codice_cards for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and created_by = auth.uid()
  );

drop policy if exists "Members can update workspace codice cards" on public.codice_cards;
create policy "Members can update workspace codice cards"
  on public.codice_cards for update to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete workspace codice cards" on public.codice_cards;
create policy "Members can delete workspace codice cards"
  on public.codice_cards for delete to authenticated
  using (public.is_workspace_member(workspace_id));

grant select, insert, update, delete on public.codice_cards to authenticated;
