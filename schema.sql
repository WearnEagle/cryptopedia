-- Run once in Supabase Dashboard > SQL Editor.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null,
  role text not null default 'user' check (role in ('user','moderator','editor','admin')),
  can_post boolean not null default false,
  created_at timestamptz default now()
);
create table public.posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  content text not null default '',
  excerpt text default '',
  cover_url text,
  status text not null default 'draft' check (status in ('draft','published','hidden')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id bigint references public.comments(id) on delete cascade,
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz default now()
);
create table public.likes (
  post_id bigint references public.posts(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (post_id, user_id)
);

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create or replace function public.can_write() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select can_post or role in ('admin','editor') from profiles where id = auth.uid()), false) $$;

-- New signups get a profile; the very first account becomes admin.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare first_user boolean;
begin
  select not exists (select 1 from profiles) into first_user;
  insert into profiles (id, username, role, can_post)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'username',''), split_part(new.email,'@',1)),
          case when first_user then 'admin' else 'user' end, first_user);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only admins may change role / can_post.
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.role <> old.role or new.can_post <> old.can_post) and coalesce(my_role(),'') <> 'admin' then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end $$;
create trigger guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

create or replace function public.touch() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
create trigger posts_touch before update on public.posts
  for each row execute function public.touch();

alter table profiles enable row level security;
alter table posts enable row level security;
alter table comments enable row level security;
alter table likes enable row level security;

-- profiles
create policy "profiles readable" on profiles for select using (true);
create policy "own or admin update" on profiles for update
  using (id = auth.uid() or my_role() = 'admin');

-- posts: anyone reads published; authors see own; staff see all
create policy "posts read" on posts for select using (
  status = 'published' or author_id = auth.uid() or my_role() in ('admin','editor','moderator'));
create policy "posts insert" on posts for insert with check (author_id = auth.uid() and can_write());
create policy "posts update" on posts for update using (
  (author_id = auth.uid() and can_write()) or my_role() in ('admin','editor','moderator'));
create policy "posts delete" on posts for delete using (author_id = auth.uid() or my_role() = 'admin');

-- comments: public read, authenticated write
create policy "comments read" on comments for select using (true);
create policy "comments insert" on comments for insert with check (user_id = auth.uid());
create policy "comments delete" on comments for delete using (
  user_id = auth.uid() or my_role() in ('admin','moderator'));

-- likes
create policy "likes read" on likes for select using (true);
create policy "likes insert" on likes for insert with check (user_id = auth.uid());
create policy "likes delete" on likes for delete using (user_id = auth.uid());

-- image storage
insert into storage.buckets (id, name, public) values ('post-images','post-images',true)
  on conflict do nothing;
create policy "images public read" on storage.objects for select using (bucket_id = 'post-images');
create policy "writers upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'post-images' and can_write() and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owners delete images" on storage.objects for delete to authenticated
  using (bucket_id = 'post-images' and ((storage.foldername(name))[1] = auth.uid()::text or my_role() = 'admin'));
