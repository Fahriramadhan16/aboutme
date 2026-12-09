create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  created_at timestamptz not null default now(),
  is_read boolean not null default false,
  device_type text not null default 'Unknown',
  browser text not null default 'Unknown',
  operating_system text not null default 'Unknown',
  user_agent text,
  constraint message_not_empty check (char_length(btrim(message)) between 1 and 1000)
);

create index if not exists messages_created_at_idx on public.messages(created_at desc);
create index if not exists messages_is_read_idx on public.messages(is_read);

alter table public.admins enable row level security;
alter table public.messages enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.admins
    where user_id = auth.uid()
  );
$$;

drop policy if exists "admins can read their own admin record" on public.admins;
create policy "admins can read their own admin record"
on public.admins for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "anonymous can insert valid messages" on public.messages;
create policy "anonymous can insert valid messages"
on public.messages for insert
to anon, authenticated
with check (
  char_length(btrim(message)) between 1 and 1000
);

drop policy if exists "admins can read messages" on public.messages;
create policy "admins can read messages"
on public.messages for select
to authenticated
using (public.is_admin());

drop policy if exists "admins can update messages" on public.messages;
create policy "admins can update messages"
on public.messages for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admins can delete messages" on public.messages;
create policy "admins can delete messages"
on public.messages for delete
to authenticated
using (public.is_admin());

-- Example: insert 'USER_UUID' after creating the user in Supabase Authentication.
-- insert into public.admins (user_id) values ('USER_UUID');
