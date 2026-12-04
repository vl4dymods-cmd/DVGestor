alter table public.vehicle_models add column if not exists model_year smallint;

drop index if exists public.vehicle_models_name_unique;
create unique index if not exists vehicle_models_name_year_unique
  on public.vehicle_models (workspace_id, brand_id, lower(name), coalesce(model_year, 0));

drop policy if exists "Members can delete workspace vehicle brands" on public.vehicle_brands;
create policy "Members can delete workspace vehicle brands"
  on public.vehicle_brands for delete to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Members can delete workspace vehicle models" on public.vehicle_models;
create policy "Members can delete workspace vehicle models"
  on public.vehicle_models for delete to authenticated
  using (public.is_workspace_member(workspace_id));

grant select, insert, update, delete on public.vehicle_brands, public.vehicle_models to authenticated;
