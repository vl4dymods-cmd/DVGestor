begin;

alter table public.appointments
  drop constraint if exists appointments_status_valid,
  drop column if exists status,
  drop column if exists closed_at;

alter table public.vehicles
  drop constraint if exists vehicles_workspace_id_license_plate_key;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.vehicle_models'::regclass
      and conname = 'vehicle_models_model_year_check'
  ) then
    alter table public.vehicle_models
      add constraint vehicle_models_model_year_check
      check (model_year is null or model_year between 1886 and 2200);
  end if;
end;
$$;

drop index if exists public.codice_cards_workspace_lookup_idx;
drop index if exists public.stock_items_workspace_quantity_idx;

alter table public.stock_items
  alter column price type numeric(12,2)
  using price::numeric(12,2);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.stock_items'::regclass and conname = 'stock_items_name_check'
  ) then
    alter table public.stock_items
      add constraint stock_items_name_check
      check (length(trim(name)) between 1 and 100);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.stock_items'::regclass and conname = 'stock_items_quantity_check'
  ) then
    alter table public.stock_items
      add constraint stock_items_quantity_check check (quantity >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.stock_items'::regclass and conname = 'stock_items_minimum_quantity_check'
  ) then
    alter table public.stock_items
      add constraint stock_items_minimum_quantity_check check (minimum_quantity >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.stock_items'::regclass and conname = 'stock_items_price_check'
  ) then
    alter table public.stock_items
      add constraint stock_items_price_check check (price is null or price >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.codice_cards'::regclass and conname = 'codice_cards_brand_name_check'
  ) then
    alter table public.codice_cards
      add constraint codice_cards_brand_name_check
      check (length(trim(brand_name)) between 1 and 60);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.codice_cards'::regclass and conname = 'codice_cards_model_name_check'
  ) then
    alter table public.codice_cards
      add constraint codice_cards_model_name_check
      check (length(trim(model_name)) between 1 and 60);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.codice_cards'::regclass and conname = 'codice_cards_model_year_check'
  ) then
    alter table public.codice_cards
      add constraint codice_cards_model_year_check
      check (model_year between 1886 and 2200);
  end if;
end;
$$;

create unique index if not exists stock_items_workspace_name_unique
  on public.stock_items (workspace_id, lower(name));

create unique index if not exists codice_cards_unique_year_idx
  on public.codice_cards (workspace_id, lower(brand_name), lower(model_name), model_year);

drop trigger if exists stock_items_set_updated_at on public.stock_items;
create trigger stock_items_set_updated_at
  before update on public.stock_items
  for each row execute function public.set_updated_at();

drop trigger if exists codice_cards_set_updated_at on public.codice_cards;
create trigger codice_cards_set_updated_at
  before update on public.codice_cards
  for each row execute function public.set_updated_at();

drop policy if exists "Members can delete workspace vehicle brands" on public.vehicle_brands;
create policy "Members can delete workspace vehicle brands"
  on public.vehicle_brands for delete to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete workspace vehicle models" on public.vehicle_models;
create policy "Members can delete workspace vehicle models"
  on public.vehicle_models for delete to authenticated
  using (public.is_workspace_member(workspace_id));

grant select, insert, update, delete on public.vehicle_brands, public.vehicle_models to authenticated;
grant select, insert, update, delete on public.stock_items, public.codice_cards to authenticated;

commit;
