create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = any (array['libra27shin@snu.ac.kr', 'snudesign2026@gmail.com'])
$$;

create table if not exists public.names (
  id text primary key default gen_random_uuid()::text,
  uid uuid not null default auth.uid(),
  t bigint not null,
  data jsonb not null default '{}'::jsonb
);
create table if not exists public.memos (like public.names including all);
create table if not exists public.memo_authors (like public.names including all);
create table if not exists public.settings (like public.names including all);

alter table public.names enable row level security;
alter table public.memos enable row level security;
alter table public.memo_authors enable row level security;
alter table public.settings enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.names, public.memos, public.memo_authors, public.settings to anon, authenticated;

create policy names_read on public.names for select using (true);
create policy names_add on public.names for insert to authenticated
  with check (uid = auth.uid() and char_length(coalesce(data ->> 'name', '')) between 1 and 40);
create policy names_edit on public.names for update to authenticated
  using (uid = auth.uid())
  with check (uid = auth.uid() and char_length(coalesce(data ->> 'name', '')) between 1 and 40);
create policy names_admin on public.names for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy names_del on public.names for delete to authenticated using (public.is_admin());

create policy memos_read on public.memos for select using (true);
create policy memos_add on public.memos for insert to authenticated
  with check (uid = auth.uid() and char_length(coalesce(data ->> 'text', '')) between 1 and 80);
create policy memos_edit on public.memos for update to authenticated
  using (uid = auth.uid())
  with check (uid = auth.uid() and char_length(coalesce(data ->> 'text', '')) between 1 and 80);
create policy memos_del on public.memos for delete to authenticated using (public.is_admin());

create policy authors_read on public.memo_authors for select to authenticated using (uid = auth.uid() or public.is_admin());
create policy authors_add on public.memo_authors for insert to authenticated with check (uid = auth.uid());
create policy authors_edit on public.memo_authors for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
create policy authors_del on public.memo_authors for delete to authenticated using (public.is_admin());

create policy settings_read on public.settings for select using (true);
create policy settings_add on public.settings for insert to authenticated with check (public.is_admin());
create policy settings_edit on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

alter publication supabase_realtime add table public.names, public.memos, public.memo_authors, public.settings;
