alter table public.items
  add column due_date date,
  add column position integer not null default 0;

create table public.list_members (
  list_id uuid not null references public.lists (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (list_id, user_id)
);

create index list_members_user_id_list_id_idx
  on public.list_members (user_id, list_id);

alter table public.list_members enable row level security;

create policy "Users can view their own list memberships"
  on public.list_members for select
  using ((select auth.uid()) = user_id);

drop policy "Users can view their own lists" on public.lists;
create policy "Users can view owned and shared lists"
  on public.lists for select
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.list_members
      where list_members.list_id = lists.id
        and list_members.user_id = (select auth.uid())
    )
  );

drop policy "Users can view items in their own lists" on public.items;
drop policy "Users can add items to their own lists" on public.items;
drop policy "Users can update items in their own lists" on public.items;
drop policy "Users can delete items in their own lists" on public.items;

create policy "Users can view items in accessible lists"
  on public.items for select
  using (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and (
          lists.user_id = (select auth.uid())
          or exists (
            select 1 from public.list_members
            where list_members.list_id = lists.id
              and list_members.user_id = (select auth.uid())
          )
        )
    )
  );

create policy "Users can add items to accessible lists"
  on public.items for insert
  with check (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and (
          lists.user_id = (select auth.uid())
          or exists (
            select 1 from public.list_members
            where list_members.list_id = lists.id
              and list_members.user_id = (select auth.uid())
          )
        )
    )
  );

create policy "Users can update items in accessible lists"
  on public.items for update
  using (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and (
          lists.user_id = (select auth.uid())
          or exists (
            select 1 from public.list_members
            where list_members.list_id = lists.id
              and list_members.user_id = (select auth.uid())
          )
        )
    )
  )
  with check (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and (
          lists.user_id = (select auth.uid())
          or exists (
            select 1 from public.list_members
            where list_members.list_id = lists.id
              and list_members.user_id = (select auth.uid())
          )
        )
    )
  );

create policy "Users can delete items in accessible lists"
  on public.items for delete
  using (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and (
          lists.user_id = (select auth.uid())
          or exists (
            select 1 from public.list_members
            where list_members.list_id = lists.id
              and list_members.user_id = (select auth.uid())
          )
        )
    )
  );

create or replace function public.share_list_with_email(
  target_list_id uuid,
  target_email text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
begin
  if not exists (
    select 1 from public.lists
    where id = target_list_id
      and user_id = (select auth.uid())
  ) then
    raise exception 'LIST_NOT_FOUND';
  end if;

  select id into target_user_id
  from auth.users
  where lower(email) = lower(btrim(target_email));

  if target_user_id is null then
    raise exception 'LIST_NOT_FOUND';
  end if;
  if target_user_id = (select auth.uid()) then
    raise exception 'CANNOT_SHARE_WITH_SELF';
  end if;

  insert into public.list_members (list_id, user_id)
  values (target_list_id, target_user_id)
  on conflict (list_id, user_id) do nothing;
end;
$$;

revoke all on function public.share_list_with_email(uuid, text) from public;
grant execute on function public.share_list_with_email(uuid, text) to authenticated;

create or replace function public.reorder_list_items(
  target_list_id uuid,
  ordered_item_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  expected_count integer;
  supplied_count integer;
  distinct_count integer;
  matching_count integer;
begin
  select count(*) into expected_count
  from public.items
  where list_id = target_list_id;

  select count(*), count(distinct item_id)
  into supplied_count, distinct_count
  from unnest(coalesce(ordered_item_ids, array[]::uuid[])) as supplied(item_id);

  select count(*) into matching_count
  from public.items
  where list_id = target_list_id
    and id = any(coalesce(ordered_item_ids, array[]::uuid[]));

  if supplied_count <> expected_count
    or distinct_count <> supplied_count
    or matching_count <> expected_count then
    raise exception 'INVALID_ITEM_ORDER';
  end if;

  update public.items as item
  set position = (ordered.ordinality - 1)::integer
  from unnest(ordered_item_ids) with ordinality as ordered(item_id, ordinality)
  where item.id = ordered.item_id
    and item.list_id = target_list_id;
end;
$$;

revoke all on function public.reorder_list_items(uuid, uuid[]) from public;
grant execute on function public.reorder_list_items(uuid, uuid[]) to authenticated;
