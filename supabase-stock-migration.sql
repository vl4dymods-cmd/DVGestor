create table if not exists public.stock_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  description text not null default '',
  quantity integer not null default 0 check (quantity >= 0),
  minimum_quantity integer not null default 0 check (minimum_quantity >= 0),
  price numeric(12,2),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id)
);

alter table public.stock_items add column if not exists price numeric(12,2);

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
end;
$$;

create unique index if not exists stock_items_workspace_name_unique
  on public.stock_items (workspace_id, lower(name));

drop index if exists public.stock_items_workspace_quantity_idx;

alter table public.stock_items enable row level security;

drop trigger if exists stock_items_set_updated_at on public.stock_items;
create trigger stock_items_set_updated_at
  before update on public.stock_items
  for each row execute function public.set_updated_at();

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

grant select, insert, update, delete on public.stock_items to authenticated;
