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

alter table public.workspace_invites enable row level security;
revoke all on public.workspace_invites from public, anon, authenticated;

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
