create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 240),
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

create index lists_user_id_created_at_idx on public.lists (user_id, created_at);
create index items_list_id_created_at_idx on public.items (list_id, created_at);

alter table public.lists enable row level security;
alter table public.items enable row level security;

create policy "Users can view their own lists"
  on public.lists for select
  using ((select auth.uid()) = user_id);

create policy "Users can create their own lists"
  on public.lists for insert
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own lists"
  on public.lists for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own lists"
  on public.lists for delete
  using ((select auth.uid()) = user_id);

create policy "Users can view items in their own lists"
  on public.items for select
  using (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and lists.user_id = (select auth.uid())
    )
  );

create policy "Users can add items to their own lists"
  on public.items for insert
  with check (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and lists.user_id = (select auth.uid())
    )
  );

create policy "Users can update items in their own lists"
  on public.items for update
  using (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and lists.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and lists.user_id = (select auth.uid())
    )
  );

create policy "Users can delete items in their own lists"
  on public.items for delete
  using (
    exists (
      select 1 from public.lists
      where lists.id = items.list_id
        and lists.user_id = (select auth.uid())
    )
  );
