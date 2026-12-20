create type public.app_role as enum ('admin', 'user');

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(trim(coalesce(new.raw_user_meta_data->>'display_name', '')), 80), ''))
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  kind text not null,
  title text not null,
  slug text not null unique,
  category text not null,
  position integer not null,
  price_cents integer not null,
  currency text not null default 'USD',
  published boolean not null default true,
  sales_enabled boolean not null default false,
  editorial jsonb not null default '{}'::jsonb,
  has_front boolean generated always as (coalesce(editorial->>'front', '') <> '') stored,
  has_back boolean generated always as (coalesce(editorial->>'back', '') <> '') stored,
  cover_rev text generated always as (md5(coalesce(editorial->>'front', '') || '|' || coalesce(editorial->>'back', ''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_kind_check check (kind in ('book', 'kit')),
  constraint products_currency_check check (currency = 'USD'),
  constraint products_sku_format check (
    (kind = 'book' and sku ~ '^RF-[0-9]{3}$') or (kind = 'kit' and sku ~ '^RF-K[0-9]{2}$')
  ),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint products_price_by_kind check (
    (kind = 'book' and price_cents in (2000, 3000, 5000, 10000, 15000))
    or (kind = 'kit' and price_cents in (25000, 50000))
  ),
  constraint products_editorial_object check (jsonb_typeof(editorial) = 'object')
);
create index products_listing_idx on public.products (published, position);
grant select on public.products to anon, authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Visitors read published products" on public.products for select to anon using (published);
create policy "Accounts read published products, admins read all" on public.products for select to authenticated
  using (published or (select public.has_role((select auth.uid()), 'admin')));
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();

-- kit membership
create table public.kit_items (
  kit_sku text not null references public.products(sku) on update cascade on delete cascade,
  book_sku text not null references public.products(sku) on update cascade on delete cascade,
  position integer not null,
  primary key (kit_sku, book_sku),
  constraint kit_items_kinds check (kit_sku ~ '^RF-K' and book_sku !~ '^RF-K')
);
create index kit_items_book_sku_idx on public.kit_items (book_sku);
grant select on public.kit_items to anon, authenticated;
grant all on public.kit_items to service_role;
alter table public.kit_items enable row level security;
create policy "Anyone reads kit contents" on public.kit_items for select to anon, authenticated using (true);

-- cart
create table public.cart_items (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  sku text not null references public.products(sku) on update cascade on delete cascade,
  added_at timestamptz not null default now(),
  primary key (user_id, sku)
);
create index cart_items_sku_idx on public.cart_items (sku);
grant select, insert, delete on public.cart_items to authenticated;
grant all on public.cart_items to service_role;
alter table public.cart_items enable row level security;
create policy "Users read own cart" on public.cart_items for select to authenticated using (user_id = (select auth.uid()));
create policy "Users add to own cart" on public.cart_items for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users remove from own cart" on public.cart_items for delete to authenticated using (user_id = (select auth.uid()));

-- orders and library (written only by the server in the checkout stage)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  status text not null default 'pending',
  total_cents integer not null,
  currency text not null default 'USD',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  constraint orders_status_check check (status in ('pending', 'paid', 'refunded', 'cancelled')),
  constraint orders_total_check check (total_cents >= 0)
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
grant select on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Users read own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sku text not null,
  title text not null,
  price_cents integer not null
);
create index order_items_order_id_idx on public.order_items (order_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Users read own order items" on public.order_items for select to authenticated
  using (order_id in (select id from public.orders where user_id = (select auth.uid())));

create table public.library_items (
  user_id uuid not null,
  sku text not null references public.products(sku) on update cascade,
  order_id uuid references public.orders(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, sku)
);
create index library_items_sku_idx on public.library_items (sku);
create index library_items_order_id_idx on public.library_items (order_id);
grant select on public.library_items to authenticated;
grant all on public.library_items to service_role;
alter table public.library_items enable row level security;
create policy "Users read own library" on public.library_items for select to authenticated using (user_id = (select auth.uid()));

-- private manuscript files
create table public.book_assets (
  sku text,
  format text check (format in ('pdf', 'epub')),
  payload bytea not null,
  sha256 text not null,
  primary key (sku, format)
);
alter table public.book_assets enable row level security;
revoke all on public.book_assets from public, anon, authenticated;
grant all on public.book_assets to service_role;

-- catalogue
insert into public.products (sku, kind, title, slug, category, position, price_cents)
select 'RF-' || lpad(n::text, 3, '0'), 'book', t,
  trim(both '-' from regexp_replace(lower(replace(t, '''', '')), '[^a-z0-9]+', '-', 'g')),
  c, n, (array[2000, 3000, 5000, 10000, 15000, 15000])[((n - 1) % 6) + 1]
from (values
  (1, 'The Indigo Ledger', 'Mystery & Deduction'),
  (2, 'The Velvet Queue', 'Mystery & Deduction'),
  (3, 'Postmarked at Dusk', 'Mystery & Deduction'),
  (4, 'A Cabinet of Alibis', 'Mystery & Deduction'),
  (5, 'The Clockmaker''s Guests', 'Mystery & Deduction'),
  (6, 'The Curator''s Last Case', 'Mystery & Deduction'),
  (7, 'The Button Exchange', 'Business & Numbers'),
  (8, 'Ink by the Ounce', 'Business & Numbers'),
  (9, 'Night Market Arithmetic', 'Business & Numbers'),
  (10, 'The Orchard Auction', 'Business & Numbers'),
  (11, 'The Workshop Equation', 'Business & Numbers'),
  (12, 'A Port of Many Trades', 'Business & Numbers'),
  (13, 'A Tram to Bellweather', 'Travel & Maps'),
  (14, 'Islands in Blue Ink', 'Travel & Maps'),
  (15, 'The Missing Milepost', 'Travel & Maps'),
  (16, 'The Sunday Timetable', 'Travel & Maps'),
  (17, 'The Switchback Atlas', 'Travel & Maps'),
  (18, 'The Last Ferry Home', 'Travel & Maps'),
  (19, 'A Window Left Lit', 'Fiction & Writing'),
  (20, 'Letters to a Stranger', 'Fiction & Writing'),
  (21, 'The Shape of a Scene', 'Fiction & Writing'),
  (22, 'Small Worlds After Dark', 'Fiction & Writing'),
  (23, 'A Chorus of Strangers', 'Fiction & Writing'),
  (24, 'The Architecture of Suspense', 'Fiction & Writing'),
  (25, 'A Quilt of Squares', 'Patterns & Codes'),
  (26, 'The Mosaic Garden', 'Patterns & Codes'),
  (27, 'The Typesetter''s Cipher', 'Patterns & Codes'),
  (28, 'Folding the Horizon', 'Patterns & Codes'),
  (29, 'The Pattern Observatory', 'Patterns & Codes'),
  (30, 'The Glass Labyrinth', 'Patterns & Codes')
) as v(n, t, c);

insert into public.products (sku, kind, title, slug, category, position, price_cents)
select 'RF-K' || lpad(n::text, 2, '0'), 'kit', t,
  trim(both '-' from regexp_replace(lower(t), '[^a-z0-9]+', '-', 'g')),
  'Collections', 100 + n, p
from (values
  (1, 'The Case Desk', 25000),
  (2, 'The Wayfinder Set', 25000),
  (3, 'The Story Studio', 25000),
  (4, 'The Grand Puzzle Library', 50000),
  (5, 'The Independent Workshop', 50000)
) as v(n, t, p);

insert into public.kit_items (kit_sku, book_sku, position)
select 'RF-K' || lpad(k::text, 2, '0'), 'RF-' || lpad(b::text, 3, '0'), pos
from (values
  (1, 3, 1), (1, 4, 2), (1, 5, 3),
  (2, 14, 1), (2, 16, 2), (2, 17, 3),
  (3, 20, 1), (3, 22, 2), (3, 23, 3),
  (4, 6, 1), (4, 18, 2), (4, 29, 3), (4, 30, 4),
  (5, 11, 1), (5, 12, 2), (5, 23, 3), (5, 24, 4)
) as v(k, b, pos);