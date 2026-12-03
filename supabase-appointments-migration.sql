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

alter table public.appointments add column if not exists status text not null default 'open';
alter table public.appointments add column if not exists closed_at timestamptz;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.appointments'::regclass
      and conname = 'appointments_status_valid'
  ) then
    alter table public.appointments
      add constraint appointments_status_valid
      check (status in ('open', 'closed'));
  end if;
end;
$$;

alter table public.appointments enable row level security;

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

grant select, insert, update, delete on public.appointments to authenticated;
