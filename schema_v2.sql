-- Run AFTER the original schema.sql. Adds clean URLs (slugs) and categories.
alter table public.posts add column if not exists slug text;
alter table public.posts add column if not exists category text not null default 'Basics';
update public.posts set slug = left(trim(both '-' from regexp_replace(lower(title),'[^a-z0-9]+','-','g')),70) || '-' || id where slug is null;
create unique index if not exists posts_slug_key on public.posts(slug);
create index if not exists posts_feed on public.posts(status, created_at desc);

create or replace function public.set_slug() returns trigger language plpgsql as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := trim(both '-' from regexp_replace(lower(new.title),'[^a-z0-9]+','-','g'));
    if new.slug = '' then new.slug := 'post'; end if;
    new.slug := left(new.slug,70) || '-' || substr(md5(random()::text || clock_timestamp()::text),1,5);
  end if;
  return new;
end $$;
drop trigger if exists posts_slug on public.posts;
create trigger posts_slug before insert on public.posts for each row execute function public.set_slug();
