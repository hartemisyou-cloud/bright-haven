-- merchant settings (singleton)
create table public.merchant_settings (
  id boolean primary key default true,
  legal_name text not null default '',
  trading_name text not null default '',
  registration_number text not null default '',
  tax_number text not null default '',
  registered_address text not null default '',
  support_email text not null default '',
  privacy_email text not null default '',
  governing_law text not null default '',
  about text not null default '',
  eligible_countries text[] not null default '{}',
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint merchant_settings_singleton check (id),
  constraint merchant_settings_no_br check (not ('BR' = any (eligible_countries))),
  constraint merchant_settings_iso check (array_to_string(eligible_countries, ',') ~ '^([A-Z]{2}(,[A-Z]{2})*)?$')
);
grant select on public.merchant_settings to anon, authenticated;
grant all on public.merchant_settings to service_role;
alter table public.merchant_settings enable row level security;
create policy "Anyone reads merchant details" on public.merchant_settings for select to anon, authenticated using (true);
insert into public.merchant_settings default values;

-- orders
alter table public.orders drop constraint orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'failed', 'expired', 'cancelled', 'rejected', 'paid', 'partially_refunded', 'refunded'));
alter table public.orders
  add column order_number text unique,
  add column idempotency_key text,
  add column customer_email text,
  add column country text,
  add column billing_country text,
  add column card_country text,
  add column consent jsonb not null default '{}'::jsonb,
  add column stripe_session_id text unique,
  add column stripe_payment_intent_id text,
  add column checkout_url text,
  add column checkout_expires_at timestamptz,
  add column livemode boolean not null default false,
  add column refunded_cents integer not null default 0,
  add column failure_reason text,
  add column needs_review boolean not null default false,
  add column review_note text,
  add column first_download_at timestamptz,
  add column updated_at timestamptz not null default now();
create unique index orders_user_idempotency_idx on public.orders (user_id, idempotency_key) where idempotency_key is not null;
create index orders_payment_intent_idx on public.orders (stripe_payment_intent_id);
create trigger orders_set_updated_at before update on public.orders for each row execute function public.set_updated_at();

create or replace function public.orders_protect_snapshot()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.user_id is distinct from old.user_id or new.total_cents is distinct from old.total_cents
     or new.currency is distinct from old.currency or new.order_number is distinct from old.order_number
     or new.consent is distinct from old.consent or new.country is distinct from old.country
     or new.customer_email is distinct from old.customer_email or new.created_at is distinct from old.created_at then
    raise exception 'order snapshot fields are immutable';
  end if;
  return new;
end $$;
create trigger orders_protect_snapshot before update on public.orders for each row execute function public.orders_protect_snapshot();

alter table public.order_items
  add column kind text,
  add column licensed_skus text[] not null default '{}',
  add column files jsonb not null default '[]'::jsonb,
  add column refunded_at timestamptz;

create or replace function public.order_items_immutable()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.order_id is distinct from old.order_id or new.sku is distinct from old.sku
     or new.title is distinct from old.title or new.price_cents is distinct from old.price_cents
     or new.kind is distinct from old.kind or new.licensed_skus is distinct from old.licensed_skus
     or new.files is distinct from old.files then
    raise exception 'order items are immutable';
  end if;
  return new;
end $$;
create trigger order_items_immutable before update on public.order_items for each row execute function public.order_items_immutable();

alter table public.library_items
  add column order_item_id uuid references public.order_items(id),
  add column revoked_at timestamptz,
  add column revoke_reason text;
create index library_items_order_item_idx on public.library_items (order_item_id);

-- refunds
create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  stripe_refund_id text unique,
  amount_cents integer not null,
  status text not null default 'requested',
  order_item_ids uuid[] not null default '{}',
  reason text not null default '',
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint refunds_amount_check check (amount_cents > 0),
  constraint refunds_status_check check (status in ('requested', 'pending', 'succeeded', 'failed', 'canceled'))
);
create index refunds_order_idx on public.refunds (order_id);
grant select on public.refunds to authenticated;
grant all on public.refunds to service_role;
alter table public.refunds enable row level security;
create policy "Users read own refunds" on public.refunds for select to authenticated
  using (order_id in (select id from public.orders where user_id = (select auth.uid())));
create trigger refunds_set_updated_at before update on public.refunds for each row execute function public.set_updated_at();

-- support and withdrawal requests
create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique,
  kind text not null,
  name text not null,
  email text not null,
  order_number text,
  message text not null,
  statement text,
  user_id uuid,
  status text not null default 'open',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint support_requests_kind_check check (kind in ('general', 'access', 'duplicate_charge', 'defective_content', 'cancellation', 'complaint', 'privacy', 'withdrawal')),
  constraint support_requests_status_check check (status in ('open', 'in_progress', 'resolved'))
);
create index support_requests_user_idx on public.support_requests (user_id, created_at desc);
create index support_requests_email_idx on public.support_requests (email, created_at desc);
grant select on public.support_requests to authenticated;
grant all on public.support_requests to service_role;
alter table public.support_requests enable row level security;
create policy "Users read own requests" on public.support_requests for select to authenticated using (user_id = (select auth.uid()));
create trigger support_requests_set_updated_at before update on public.support_requests for each row execute function public.set_updated_at();

-- server-only tables
create table public.stripe_events (
  event_id text primary key,
  type text not null,
  livemode boolean not null,
  object_id text,
  order_id uuid,
  stripe_created timestamptz,
  status text not null default 'received',
  attempts integer not null default 0,
  last_error text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  constraint stripe_events_status_check check (status in ('received', 'processed', 'failed', 'ignored'))
);
create index stripe_events_received_idx on public.stripe_events (received_at desc);
create index stripe_events_order_idx on public.stripe_events (order_id);

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique,
  kind text not null,
  to_email text not null,
  subject text not null,
  body_text text not null,
  body_html text not null,
  order_id uuid,
  support_request_id uuid,
  status text not null default 'queued',
  attempts integer not null default 0,
  last_error text,
  next_attempt_at timestamptz not null default now(),
  provider_message_id text,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  constraint email_outbox_status_check check (status in ('queued', 'sent', 'failed'))
);
create index email_outbox_queue_idx on public.email_outbox (status, next_attempt_at);
create index email_outbox_order_idx on public.email_outbox (order_id);

create table public.download_tokens (
  token_hash text primary key,
  user_id uuid not null,
  sku text not null,
  format text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  constraint download_tokens_format_check check (format in ('pdf', 'epub'))
);
create index download_tokens_expiry_idx on public.download_tokens (expires_at);

create table public.download_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  sku text not null,
  format text not null,
  order_id uuid,
  created_at timestamptz not null default now()
);
create index download_events_user_idx on public.download_events (user_id, created_at desc);
create index download_events_order_idx on public.download_events (order_id);

alter table public.stripe_events enable row level security;
alter table public.email_outbox enable row level security;
alter table public.download_tokens enable row level security;
alter table public.download_events enable row level security;
revoke all on public.stripe_events, public.email_outbox, public.download_tokens, public.download_events from public, anon, authenticated;
grant all on public.stripe_events, public.email_outbox, public.download_tokens, public.download_events to service_role;

-- transactional routines (service role only)
create or replace function public.create_order(
  p_user_id uuid, p_idempotency_key text, p_email text, p_country text, p_consent jsonb, p_items jsonb
) returns public.orders language plpgsql set search_path = public as $$
declare
  o public.orders;
  it jsonb;
  p public.products;
  v_total integer := 0;
begin
  select * into o from public.orders where user_id = p_user_id and idempotency_key = p_idempotency_key;
  if found then return o; end if;
  if (select count(*) from public.orders where user_id = p_user_id and created_at > now() - interval '1 hour') >= 8 then
    raise exception 'RF_RATE_LIMIT';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'RF_EMPTY'; end if;
  if (select count(distinct x->>'sku') from jsonb_array_elements(p_items) x) <> jsonb_array_length(p_items) then
    raise exception 'RF_DUPLICATE';
  end if;
  for it in select * from jsonb_array_elements(p_items) loop
    select * into p from public.products where sku = it->>'sku';
    if not found or not p.published or not p.sales_enabled then raise exception 'RF_NOT_FOR_SALE %', it->>'sku'; end if;
    if p.currency <> 'USD' or p.price_cents <> (it->>'price_cents')::integer then raise exception 'RF_PRICE_CHANGED %', it->>'sku'; end if;
    v_total := v_total + p.price_cents;
  end loop;
  insert into public.orders (user_id, status, total_cents, currency, order_number, idempotency_key, customer_email, country, consent)
  values (p_user_id, 'pending', v_total, 'USD',
          'RFO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
          p_idempotency_key, p_email, p_country, p_consent)
  returning * into o;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus, files)
  select o.id, x->>'sku', x->>'title', (select pr.price_cents from public.products pr where pr.sku = x->>'sku'), x->>'kind',
         array(select jsonb_array_elements_text(x->'licensed_skus')), coalesce(x->'files', '[]'::jsonb)
  from jsonb_array_elements(p_items) x;
  return o;
end $$;

create or replace function public.fulfil_order(
  p_order_id uuid, p_payment_intent text, p_billing_country text, p_card_country text
) returns text language plpgsql set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'order not found'; end if;
  if o.status in ('paid', 'partially_refunded', 'refunded') then return 'already'; end if;
  update public.orders set status = 'paid', paid_at = now(), stripe_payment_intent_id = p_payment_intent,
    billing_country = p_billing_country, card_country = p_card_country, failure_reason = null
  where id = o.id;
  insert into public.library_items (user_id, sku, order_id, order_item_id, granted_at, revoked_at, revoke_reason)
  select o.user_id, m.sku, o.id, oi.id, now(), null, null
  from public.order_items oi cross join lateral unnest(oi.licensed_skus) as m(sku)
  where oi.order_id = o.id
  on conflict (user_id, sku) do update
    set order_id = excluded.order_id, order_item_id = excluded.order_item_id, granted_at = excluded.granted_at,
        revoked_at = null, revoke_reason = null
    where public.library_items.revoked_at is not null;
  delete from public.cart_items c where c.user_id = o.user_id
    and c.sku in (select oi.sku from public.order_items oi where oi.order_id = o.id);
  return 'fulfilled';
end $$;

create or replace function public.apply_order_refund(p_order_id uuid, p_refunded_cents integer)
returns text language plpgsql set search_path = public as $$
declare
  o public.orders;
  v_new integer;
  v_items uuid[];
  v_unmapped boolean;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'order not found'; end if;
  if o.status not in ('paid', 'partially_refunded', 'refunded') then return 'not_paid'; end if;
  v_new := greatest(o.refunded_cents, least(coalesce(p_refunded_cents, 0), o.total_cents));
  if v_new <= 0 then return 'none'; end if;
  if v_new >= o.total_cents then
    update public.orders set status = 'refunded', refunded_cents = v_new where id = o.id;
    update public.order_items set refunded_at = coalesce(refunded_at, now()) where order_id = o.id;
    update public.library_items set revoked_at = now(), revoke_reason = 'refunded' where order_id = o.id and revoked_at is null;
    return 'refunded';
  end if;
  select coalesce(array_agg(distinct i), '{}') into v_items
  from public.refunds r, unnest(r.order_item_ids) i
  where r.order_id = o.id and r.status in ('pending', 'succeeded');
  select exists (select 1 from public.refunds r where r.order_id = o.id and r.status in ('pending', 'succeeded')
                 and cardinality(r.order_item_ids) = 0) into v_unmapped;
  update public.order_items set refunded_at = coalesce(refunded_at, now()) where order_id = o.id and id = any (v_items);
  update public.library_items set revoked_at = now(), revoke_reason = 'refunded'
    where order_id = o.id and order_item_id = any (v_items) and revoked_at is null;
  update public.orders set status = 'partially_refunded', refunded_cents = v_new,
    needs_review = needs_review or v_unmapped,
    review_note = case when v_unmapped then 'A partial refund was made outside the admin panel. No title was revoked for it; decide which titles it covers.' else review_note end
  where id = o.id;
  return 'partially_refunded';
end $$;

create or replace function public.book_asset_manifest()
returns table (sku text, format text, sha256 text, bytes integer) language sql stable set search_path = public as $$
  select a.sku, a.format, a.sha256, octet_length(a.payload) from public.book_assets a
$$;

create or replace function public.get_book_asset(p_sku text, p_format text)
returns table (payload_b64 text, sha256 text, bytes integer) language sql stable set search_path = public as $$
  select encode(a.payload, 'base64'), a.sha256, octet_length(a.payload)
  from public.book_assets a where a.sku = p_sku and a.format = p_format
$$;

create or replace function public.put_book_asset(p_sku text, p_format text, p_payload_b64 text, p_sha256 text)
returns integer language plpgsql set search_path = public as $$
declare v bytea := decode(p_payload_b64, 'base64');
begin
  if not exists (select 1 from public.products where sku = p_sku and kind = 'book') then raise exception 'RF_UNKNOWN_BOOK'; end if;
  if p_format not in ('pdf', 'epub') then raise exception 'RF_BAD_FORMAT'; end if;
  if octet_length(v) = 0 or encode(sha256(v), 'hex') <> lower(p_sha256) then raise exception 'RF_CHECKSUM_MISMATCH'; end if;
  insert into public.book_assets (sku, format, payload, sha256) values (p_sku, p_format, v, lower(p_sha256))
  on conflict (sku, format) do update set payload = excluded.payload, sha256 = excluded.sha256;
  return octet_length(v);
end $$;

revoke execute on function public.create_order(uuid, text, text, text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.fulfil_order(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.apply_order_refund(uuid, integer) from public, anon, authenticated;
revoke execute on function public.book_asset_manifest() from public, anon, authenticated;
revoke execute on function public.get_book_asset(text, text) from public, anon, authenticated;
revoke execute on function public.put_book_asset(text, text, text, text) from public, anon, authenticated;
revoke execute on function public.orders_protect_snapshot() from public, anon, authenticated;
revoke execute on function public.order_items_immutable() from public, anon, authenticated;
grant execute on function public.create_order(uuid, text, text, text, jsonb, jsonb) to service_role;
grant execute on function public.fulfil_order(uuid, text, text, text) to service_role;
grant execute on function public.apply_order_refund(uuid, integer) to service_role;
grant execute on function public.book_asset_manifest() to service_role;
grant execute on function public.get_book_asset(text, text) to service_role;
grant execute on function public.put_book_asset(text, text, text, text) to service_role;

-- self-test with isolated fixtures; everything inside the inner block is rolled back
do $test$
declare
  u uuid := gen_random_uuid();
  o public.orders;
  o2 public.orders;
  r text;
  n integer;
  fails text := '';
  items jsonb := '[{"sku":"RF-001","title":"t","kind":"book","price_cents":2000,"licensed_skus":["RF-001"],"files":[]},{"sku":"RF-K01","title":"k","kind":"kit","price_cents":25000,"licensed_skus":["RF-003","RF-004","RF-005"],"files":[]}]';
  bad jsonb := '[{"sku":"RF-002","title":"t","kind":"book","price_cents":100,"licensed_skus":["RF-002"],"files":[]}]';
begin
  begin
    begin
      perform public.create_order(u, 'k0', 'x@example.invalid', 'US', '{}'::jsonb, items);
      fails := fails || ' sales-disabled-accepted';
    exception when others then null;
    end;
    update public.products set sales_enabled = true where sku in ('RF-001', 'RF-002', 'RF-K01');
    o := public.create_order(u, 'k1', 'x@example.invalid', 'US', '{"v":1}'::jsonb, items);
    if o.total_cents <> 27000 or o.status <> 'pending' or o.order_number is null then fails := fails || ' create'; end if;
    o2 := public.create_order(u, 'k1', 'x@example.invalid', 'US', '{"v":1}'::jsonb, items);
    if o2.id <> o.id then fails := fails || ' idempotency'; end if;
    begin
      perform public.create_order(u, 'k2', 'x@example.invalid', 'US', '{}'::jsonb, bad);
      fails := fails || ' wrong-price-accepted';
    exception when others then null;
    end;
    r := public.apply_order_refund(o.id, 27000);
    if r <> 'not_paid' then fails := fails || ' refund-before-payment'; end if;
    r := public.fulfil_order(o.id, 'pi_selftest', 'US', 'US');
    if r <> 'fulfilled' then fails := fails || ' fulfil'; end if;
    select count(*) into n from public.library_items where user_id = u and revoked_at is null;
    if n <> 4 then fails := fails || ' licences=' || n; end if;
    r := public.fulfil_order(o.id, 'pi_selftest', 'US', 'US');
    select count(*) into n from public.library_items where user_id = u;
    if r <> 'already' or n <> 4 then fails := fails || ' replay'; end if;
    begin
      update public.order_items set price_cents = 1 where order_id = o.id;
      fails := fails || ' item-mutable';
    exception when others then null;
    end;
    begin
      update public.orders set total_cents = 1 where id = o.id;
      fails := fails || ' order-mutable';
    exception when others then null;
    end;
    insert into public.refunds (order_id, stripe_refund_id, amount_cents, status, order_item_ids)
      select o.id, 're_selftest', 25000, 'succeeded', array[oi.id] from public.order_items oi where oi.order_id = o.id and oi.sku = 'RF-K01';
    r := public.apply_order_refund(o.id, 25000);
    select count(*) into n from public.library_items where user_id = u and revoked_at is null;
    if r <> 'partially_refunded' or n <> 1 then fails := fails || ' partial=' || r || '/' || n; end if;
    r := public.apply_order_refund(o.id, 100);
    if (select refunded_cents from public.orders where id = o.id) <> 25000 then fails := fails || ' refund-regressed'; end if;
    r := public.apply_order_refund(o.id, 27000);
    select count(*) into n from public.library_items where user_id = u and revoked_at is null;
    if r <> 'refunded' or n <> 0 then fails := fails || ' full-refund'; end if;
    r := public.fulfil_order(o.id, 'pi_selftest', 'US', 'US');
    select count(*) into n from public.library_items where user_id = u and revoked_at is null;
    if r <> 'already' or n <> 0 or (select status from public.orders where id = o.id) <> 'refunded' then
      fails := fails || ' status-regressed';
    end if;
    raise exception 'RF_SELFTEST_ROLLBACK';
  exception when others then
    if sqlerrm <> 'RF_SELFTEST_ROLLBACK' then fails := fails || ' crashed:' || sqlerrm; end if;
  end;
  if exists (select 1 from public.orders where user_id = u) then fails := fails || ' fixtures-leaked'; end if;
  if fails <> '' then raise exception 'self-test failed:%', fails; end if;
end $test$;