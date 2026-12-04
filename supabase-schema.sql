create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index if not exists workspace_members_user_idx
  on public.workspace_members (user_id, created_at);

create table if not exists public.workspace_invites (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  code text not null unique check (code ~ '^[a-z0-9#$%&]{6}$'),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

delete from public.workspace_invites
where code !~ '^[a-z0-9#$%&]{6}$';

do $$
declare
  constraint_record record;
begin
  for constraint_record in
    select con.conname
    from pg_constraint as con
    join pg_attribute as attr
      on attr.attrelid = con.conrelid
     and attr.attnum = any(con.conkey)
    where con.conrelid = 'public.workspace_invites'::regclass
      and con.contype = 'c'
      and attr.attname = 'code'
  loop
    execute pg_catalog.format(
      'alter table public.workspace_invites drop constraint %I',
      constraint_record.conname
    );
  end loop;

  alter table public.workspace_invites
    add constraint workspace_invites_code_check
    check (code ~ '^[a-z0-9#$%&]{6}$');
end;
$$;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  first_name text not null check (length(trim(first_name)) between 1 and 60),
  last_name text not null check (length(trim(last_name)) between 1 and 60),
  phone text not null check (length(trim(phone)) between 1 and 30),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id)
);

create index if not exists clients_workspace_created_idx
  on public.clients (workspace_id, created_at desc);

create table if not exists public.vehicle_brands (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (id, workspace_id)
);

create unique index if not exists vehicle_brands_name_unique
  on public.vehicle_brands (workspace_id, lower(name));

create table if not exists public.vehicle_models (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  brand_id uuid not null,
  name text not null check (length(trim(name)) between 1 and 60),
  model_year smallint check (model_year is null or model_year between 1886 and 2200),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (id, workspace_id, brand_id),
  constraint vehicle_models_brand_workspace_fk
    foreign key (brand_id, workspace_id)
    references public.vehicle_brands (id, workspace_id)
    on delete cascade
);

alter table public.vehicle_models add column if not exists model_year smallint;
drop index if exists public.vehicle_models_name_unique;
create unique index if not exists vehicle_models_name_year_unique
  on public.vehicle_models (workspace_id, brand_id, lower(name), coalesce(model_year, 0));

create index if not exists vehicle_models_brand_idx
  on public.vehicle_models (workspace_id, brand_id);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null,
  brand_id uuid not null,
  model_id uuid not null,
  model_year smallint,
  license_plate text not null,
  technical_data jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id),
  constraint vehicles_client_workspace_fk
    foreign key (client_id, workspace_id)
    references public.clients (id, workspace_id)
    on delete cascade,
  constraint vehicles_brand_workspace_fk
    foreign key (brand_id, workspace_id)
    references public.vehicle_brands (id, workspace_id)
    on delete restrict,
  constraint vehicles_model_brand_workspace_fk
    foreign key (model_id, workspace_id, brand_id)
    references public.vehicle_models (id, workspace_id, brand_id)
    on delete restrict,
  constraint vehicles_model_year_valid
    check (model_year is null or model_year between 1886 and 2200)
);

alter table public.vehicles add column if not exists brand_id uuid;
alter table public.vehicles add column if not exists model_id uuid;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'vehicles' and column_name = 'brand'
  ) and exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'vehicles' and column_name = 'model'
  ) then
    insert into public.vehicle_brands (workspace_id, name)
    select distinct v.workspace_id, coalesce(nullif(trim(v.brand), ''), 'Sin marca')
    from public.vehicles as v
    on conflict do nothing;

    insert into public.vehicle_models (workspace_id, brand_id, name)
    select distinct
      v.workspace_id,
      b.id,
      coalesce(nullif(trim(v.model), ''), 'Sin modelo')
    from public.vehicles as v
    join public.vehicle_brands as b
      on b.workspace_id = v.workspace_id
      and lower(b.name) = lower(coalesce(nullif(trim(v.brand), ''), 'Sin marca'))
    on conflict do nothing;

    update public.vehicles as v
    set brand_id = b.id, model_id = m.id
    from public.vehicle_brands as b
    join public.vehicle_models as m
      on m.workspace_id = b.workspace_id
      and m.brand_id = b.id
    where b.workspace_id = v.workspace_id
      and lower(b.name) = lower(coalesce(nullif(trim(v.brand), ''), 'Sin marca'))
      and lower(m.name) = lower(coalesce(nullif(trim(v.model), ''), 'Sin modelo'));

    alter table public.vehicles drop column brand;
    alter table public.vehicles drop column model;
  end if;
end;
$$;

alter table public.vehicles alter column brand_id set not null;
alter table public.vehicles alter column model_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.vehicles'::regclass
      and conname = 'vehicles_brand_workspace_fk'
  ) then
    alter table public.vehicles
      add constraint vehicles_brand_workspace_fk
      foreign key (brand_id, workspace_id)
      references public.vehicle_brands (id, workspace_id)
      on delete restrict;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.vehicles'::regclass
      and conname = 'vehicles_model_brand_workspace_fk'
  ) then
    alter table public.vehicles
      add constraint vehicles_model_brand_workspace_fk
      foreign key (model_id, workspace_id, brand_id)
      references public.vehicle_models (id, workspace_id, brand_id)
      on delete restrict;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.vehicles'::regclass
      and conname = 'vehicles_client_workspace_fk'
  ) then
    alter table public.vehicles
      add constraint vehicles_client_workspace_fk
      foreign key (client_id, workspace_id)
      references public.clients (id, workspace_id)
      on delete cascade;
  end if;
end;
$$;

create unique index if not exists vehicles_workspace_plate_unique
  on public.vehicles (workspace_id, lower(license_plate));

create index if not exists vehicles_workspace_client_idx
  on public.vehicles (workspace_id, client_id);

create table if not exists public.stock_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  description text not null default '',
  quantity integer not null default 0 check (quantity >= 0),
  minimum_quantity integer not null default 0 check (minimum_quantity >= 0),
  price numeric(12,2) check (price is null or price >= 0),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id)
);

alter table public.stock_items add column if not exists price numeric(12,2);

create unique index if not exists stock_items_workspace_name_unique
  on public.stock_items (workspace_id, lower(name));

drop index if exists public.stock_items_workspace_quantity_idx;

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

drop index if exists public.codice_cards_workspace_lookup_idx;

create unique index if not exists codice_cards_unique_year_idx
  on public.codice_cards (workspace_id, lower(brand_name), lower(model_name), model_year);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  appointment_date date not null,
  client_id uuid,
  vehicle_id uuid,
  description text not null check (length(trim(description)) between 1 and 300),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (id, workspace_id),
  constraint appointments_client_workspace_fk
    foreign key (client_id, workspace_id)
    references public.clients (id, workspace_id)
    on delete set null (client_id),
  constraint appointments_vehicle_workspace_fk
    foreign key (vehicle_id, workspace_id)
    references public.vehicles (id, workspace_id)
    on delete set null (vehicle_id)
);

create index if not exists appointments_workspace_date_idx
  on public.appointments (workspace_id, appointment_date);

create or replace function public.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members as wm
    where wm.workspace_id = target_workspace
      and wm.user_id = auth.uid()
  );
$$;

revoke all on function public.is_workspace_member(uuid) from public, anon;
grant execute on function public.is_workspace_member(uuid) to authenticated;

create or replace function public.create_workspace(workspace_name text default 'D y V Gestor')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_workspace_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión para crear un espacio de trabajo.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(auth.uid()::text, 0)
  );

  select wm.workspace_id into new_workspace_id
  from public.workspace_members as wm
  where wm.user_id = auth.uid()
  order by wm.created_at, wm.workspace_id
  limit 1;

  if new_workspace_id is not null then
    return new_workspace_id;
  end if;

  insert into public.workspaces (name, created_by)
  values (coalesce(nullif(trim(workspace_name), ''), 'D y V Gestor'), auth.uid())
  returning id into new_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, auth.uid(), 'owner');

  return new_workspace_id;
end;
$$;

revoke all on function public.create_workspace(text) from public, anon;
grant execute on function public.create_workspace(text) to authenticated;

create or replace function public.create_workspace_invite()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_workspace uuid;
  invite_code text;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión para invitar a otra persona.';
  end if;

  select wm.workspace_id into target_workspace
  from public.workspace_members as wm
  where wm.user_id = auth.uid()
    and wm.role = 'owner'
  order by wm.created_at, wm.workspace_id
  limit 1;

  if target_workspace is null then
    raise exception 'Solo el responsable del taller puede crear invitaciones.';
  end if;

  loop
    invite_code := '';
    for char_index in 1..6 loop
      invite_code := invite_code || substr(
        'abcdefghijklmnopqrstuvwxyz0123456789#$%&',
        1 + floor(pg_catalog.random() * 40)::integer,
        1
      );
    end loop;
    exit when not exists (
      select 1
      from public.workspace_invites as wi
      where wi.code = invite_code
    );
  end loop;

  insert into public.workspace_invites (workspace_id, code, created_by, expires_at)
  values (target_workspace, invite_code, auth.uid(), pg_catalog.now() + interval '7 days')
  on conflict (workspace_id) do update
  set code = excluded.code,
      created_by = excluded.created_by,
      created_at = excluded.created_at,
      expires_at = excluded.expires_at;

  return invite_code;
end;
$$;

revoke all on function public.create_workspace_invite() from public, anon;
grant execute on function public.create_workspace_invite() to authenticated;

create or replace function public.join_workspace_with_invite(invite_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_workspace uuid;
  normalized_code text;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión antes de unirte a un taller.';
  end if;

  if exists (
    select 1
    from public.workspace_members as wm
    where wm.user_id = auth.uid()
  ) then
    raise exception 'Esta cuenta ya está vinculada a un taller.';
  end if;

  normalized_code := lower(trim(coalesce(invite_code, '')));
  if normalized_code !~ '^[a-z0-9#$%&]{6}$' then
    raise exception 'El código de invitación no es válido.';
  end if;

  select wi.workspace_id into target_workspace
  from public.workspace_invites as wi
  where wi.code = normalized_code
    and wi.expires_at > pg_catalog.now()
  for update;

  if target_workspace is null then
    raise exception 'El código de invitación es incorrecto o ha caducado.';
  end if;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (target_workspace, auth.uid(), 'member');

  delete from public.workspace_invites as wi
  where wi.workspace_id = target_workspace;

  return target_workspace;
end;
$$;

revoke all on function public.join_workspace_with_invite(text) from public, anon;
grant execute on function public.join_workspace_with_invite(text) to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists clients_set_updated_at on public.clients;
create trigger clients_set_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

drop trigger if exists vehicles_set_updated_at on public.vehicles;
create trigger vehicles_set_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

drop trigger if exists stock_items_set_updated_at on public.stock_items;
create trigger stock_items_set_updated_at
  before update on public.stock_items
  for each row execute function public.set_updated_at();

drop trigger if exists codice_cards_set_updated_at on public.codice_cards;
create trigger codice_cards_set_updated_at
  before update on public.codice_cards
  for each row execute function public.set_updated_at();

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invites enable row level security;
alter table public.clients enable row level security;
alter table public.vehicle_brands enable row level security;
alter table public.vehicle_models enable row level security;
alter table public.vehicles enable row level security;
alter table public.appointments enable row level security;

drop policy if exists "Members can view their workspace" on public.workspaces;
create policy "Members can view their workspace"
  on public.workspaces for select to authenticated
  using (public.is_workspace_member(id));

drop policy if exists "Users can view their memberships" on public.workspace_members;
create policy "Users can view their memberships"
  on public.workspace_members for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Members can view workspace clients" on public.clients;
create policy "Members can view workspace clients"
  on public.clients for select to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can add workspace clients" on public.clients;
create policy "Members can add workspace clients"
  on public.clients for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and created_by = auth.uid()
  );

drop policy if exists "Members can update workspace clients" on public.clients;
create policy "Members can update workspace clients"
  on public.clients for update to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete workspace clients" on public.clients;
create policy "Members can delete workspace clients"
  on public.clients for delete to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can view workspace vehicle brands" on public.vehicle_brands;
create policy "Members can view workspace vehicle brands"
  on public.vehicle_brands for select to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can add workspace vehicle brands" on public.vehicle_brands;
create policy "Members can add workspace vehicle brands"
  on public.vehicle_brands for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and created_by = auth.uid()
  );

drop policy if exists "Members can delete workspace vehicle brands" on public.vehicle_brands;
create policy "Members can delete workspace vehicle brands"
  on public.vehicle_brands for delete to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can view workspace vehicle models" on public.vehicle_models;
create policy "Members can view workspace vehicle models"
  on public.vehicle_models for select to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can add workspace vehicle models" on public.vehicle_models;
create policy "Members can add workspace vehicle models"
  on public.vehicle_models for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and created_by = auth.uid()
  );

drop policy if exists "Members can delete workspace vehicle models" on public.vehicle_models;
create policy "Members can delete workspace vehicle models"
  on public.vehicle_models for delete to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can view workspace vehicles" on public.vehicles;
create policy "Members can view workspace vehicles"
  on public.vehicles for select to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can add workspace vehicles" on public.vehicles;
create policy "Members can add workspace vehicles"
  on public.vehicles for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and created_by = auth.uid()
  );

drop policy if exists "Members can update workspace vehicles" on public.vehicles;
create policy "Members can update workspace vehicles"
  on public.vehicles for update to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete workspace vehicles" on public.vehicles;
create policy "Members can delete workspace vehicles"
  on public.vehicles for delete to authenticated
  using (public.is_workspace_member(workspace_id));

alter table public.stock_items enable row level security;

drop policy if exists "Members can view workspace stock" on public.stock_items;
create policy "Members can view workspace stock"
  on public.stock_items for select to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can add workspace stock" on public.stock_items;
create policy "Members can add workspace stock"
  on public.stock_items for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and created_by = auth.uid()
  );

drop policy if exists "Members can update workspace stock" on public.stock_items;
create policy "Members can update workspace stock"
  on public.stock_items for update to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete workspace stock" on public.stock_items;
create policy "Members can delete workspace stock"
  on public.stock_items for delete to authenticated
  using (public.is_workspace_member(workspace_id));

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

drop policy if exists "Members can view workspace appointments" on public.appointments;
create policy "Members can view workspace appointments"
  on public.appointments for select to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can add workspace appointments" on public.appointments;
create policy "Members can add workspace appointments"
  on public.appointments for insert to authenticated
  with check (
    public.is_workspace_member(workspace_id)
    and created_by = auth.uid()
  );

drop policy if exists "Members can update workspace appointments" on public.appointments;
create policy "Members can update workspace appointments"
  on public.appointments for update to authenticated
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete workspace appointments" on public.appointments;
create policy "Members can delete workspace appointments"
  on public.appointments for delete to authenticated
  using (public.is_workspace_member(workspace_id));

grant select on public.workspaces, public.workspace_members to authenticated;
revoke all on public.workspace_invites from public, anon, authenticated;
grant select, insert, update, delete on public.vehicle_brands, public.vehicle_models to authenticated;
grant select, insert, update, delete on public.clients, public.vehicles to authenticated;
grant select, insert, update, delete on public.stock_items to authenticated;
grant select, insert, update, delete on public.codice_cards to authenticated;
grant select, insert, update, delete on public.appointments to authenticated;
