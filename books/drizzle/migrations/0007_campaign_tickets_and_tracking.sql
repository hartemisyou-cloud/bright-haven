-- campaign tickets, external purchases and tracking outbox for the central store

alter table public.orders
  add column checkout_context jsonb not null default '{}'::jsonb,
  add column dispute_status text not null default 'none',
  add constraint orders_checkout_context_object check (jsonb_typeof(checkout_context) = 'object'),
  add constraint orders_dispute_status_check check (dispute_status in ('none', 'open', 'won', 'lost'));

-- campaigns receive traffic from the foundation site
create table public.campaigns (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  title text not null,
  goal_cents integer check (goal_cents is null or goal_cents > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant all on public.campaigns to service_role;
alter table public.campaigns enable row level security;
create trigger campaigns_set_updated_at before update on public.campaigns for each row execute function public.set_updated_at();

-- fixed ticket prices and the product that backs each one
create table public.campaign_ticket_mappings (
  ticket_cents integer primary key check (ticket_cents in (2000, 3000, 5000, 10000, 15000, 25000, 50000)),
  sku text references public.products (sku),
  updated_at timestamptz not null default now()
);
create index campaign_ticket_mappings_sku_idx on public.campaign_ticket_mappings (sku);
grant all on public.campaign_ticket_mappings to service_role;
alter table public.campaign_ticket_mappings enable row level security;

create or replace function public.validate_campaign_ticket_mapping() returns trigger
language plpgsql set search_path = public as $$
declare p public.products%rowtype;
begin
  if new.sku is not null then
    select * into p from public.products where sku = new.sku;
    if not found or p.price_cents <> new.ticket_cents then
      raise exception 'Mapped product must have the exact ticket price';
    end if;
    if (new.ticket_cents in (25000, 50000) and p.kind <> 'kit') or (new.ticket_cents not in (25000, 50000) and p.kind <> 'book') then
      raise exception 'Ticket and product type do not match';
    end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
revoke execute on function public.validate_campaign_ticket_mapping() from public, anon, authenticated;
create trigger validate_campaign_ticket_mapping before insert or update on public.campaign_ticket_mappings for each row execute function public.validate_campaign_ticket_mapping();

insert into public.campaign_ticket_mappings (ticket_cents, sku) values
  (2000, 'RF-001'), (3000, null), (5000, 'RF-003'), (10000, 'RF-004'),
  (15000, null), (25000, 'RF-K01'), (50000, 'RF-K04');

-- orders started from the foundation site
create table public.external_purchases (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id),
  public_token text not null unique check (public_token ~ '^[A-Za-z0-9_-]{40,80}$'),
  source_origin text not null,
  idempotency_key text not null,
  campaign_slug text not null references public.campaigns (slug),
  ticket_cents integer not null check (ticket_cents in (2000, 3000, 5000, 10000, 15000, 25000, 50000)),
  ebook_sku text not null references public.products (sku),
  attribution jsonb not null default '{}'::jsonb check (jsonb_typeof(attribution) = 'object'),
  marketing_consent jsonb not null default '{"granted":false}'::jsonb check (jsonb_typeof(marketing_consent) = 'object'),
  buyer_ip_hash text not null default '',
  buyer_ua_hash text not null default '',
  client_ip text,
  client_user_agent text,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (source_origin, idempotency_key)
);
create index external_purchases_campaign_created_idx on public.external_purchases (campaign_slug, created_at desc);
create index external_purchases_order_idx on public.external_purchases (order_id);
create index external_purchases_ebook_sku_idx on public.external_purchases (ebook_sku);
grant all on public.external_purchases to service_role;
alter table public.external_purchases enable row level security;

-- delivery queue for utmify and meta capi
create table public.tracking_outbox (
  id uuid primary key default gen_random_uuid(),
  external_purchase_id uuid not null references public.external_purchases (id),
  provider text not null check (provider in ('utmify', 'meta_capi')),
  event_kind text not null check (event_kind in ('purchase', 'refund', 'chargeback')),
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'failed', 'blocked')),
  attempts integer not null default 0 check (attempts >= 0),
  next_attempt_at timestamptz not null default now(),
  last_error text,
  provider_response text,
  stable_event_id text not null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (external_purchase_id, provider, event_kind)
);
create index tracking_outbox_due_idx on public.tracking_outbox (status, next_attempt_at);
grant all on public.tracking_outbox to service_role;
alter table public.tracking_outbox enable row level security;

create table public.external_checkout_rate_limits (
  rate_key text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);
grant all on public.external_checkout_rate_limits to service_role;
alter table public.external_checkout_rate_limits enable row level security;

create or replace function public.consume_external_checkout_rate(_rate_key text, _limit integer, _window_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_count integer;
begin
  if _rate_key !~ '^[0-9a-f]{64}$' or _limit < 1 or _limit > 100 or _window_seconds < 60 or _window_seconds > 86400 then
    raise exception 'Invalid rate-limit parameters';
  end if;
  insert into public.external_checkout_rate_limits (rate_key, request_count)
  values (_rate_key, 1)
  on conflict (rate_key) do update set
    request_count = case when public.external_checkout_rate_limits.window_started_at <= now() - make_interval(secs => _window_seconds) then 1 else public.external_checkout_rate_limits.request_count + 1 end,
    window_started_at = case when public.external_checkout_rate_limits.window_started_at <= now() - make_interval(secs => _window_seconds) then now() else public.external_checkout_rate_limits.window_started_at end,
    updated_at = now()
  returning request_count into v_count;
  return v_count <= _limit;
end $$;
revoke execute on function public.consume_external_checkout_rate(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_external_checkout_rate(text, integer, integer) to service_role;

create or replace function public.claim_tracking_outbox(_limit integer)
returns setof public.tracking_outbox language plpgsql security definer set search_path = public as $$
begin
  return query with due as (
    select id from public.tracking_outbox
    where ((status in ('pending', 'failed') and next_attempt_at <= now() and attempts < 12) or (status = 'sending' and updated_at < now() - interval '10 minutes'))
    order by created_at for update skip locked limit least(greatest(_limit, 1), 25)
  ), claimed as (
    update public.tracking_outbox t set status = 'sending', attempts = t.attempts + 1, updated_at = now()
    from due where t.id = due.id returning t.*
  ) select * from claimed;
end $$;
revoke execute on function public.claim_tracking_outbox(integer) from public, anon, authenticated;
grant execute on function public.claim_tracking_outbox(integer) to service_role;

-- side effects of order payments on the tracking outbox
create or replace function public.record_external_order_effects() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_external_id uuid;
begin
  select id into v_external_id from public.external_purchases where order_id = new.id;
  if new.paid_at is not null and old.paid_at is null and v_external_id is not null then
    insert into public.tracking_outbox (external_purchase_id, provider, event_kind, stable_event_id)
    select v_external_id, p.provider, 'purchase', 'purchase:' || new.id::text
    from (values ('utmify'), ('meta_capi')) as p (provider)
    on conflict (external_purchase_id, provider, event_kind) do nothing;
  end if;
  if new.refunded_cents > old.refunded_cents and new.status in ('refunded', 'partially_refunded') and v_external_id is not null then
    insert into public.tracking_outbox (external_purchase_id, provider, event_kind, stable_event_id)
    values (v_external_id, 'utmify', 'refund', 'refund:' || new.id::text)
    on conflict do nothing;
  end if;
  if new.dispute_status = 'lost' and old.dispute_status is distinct from 'lost' and v_external_id is not null then
    insert into public.tracking_outbox (external_purchase_id, provider, event_kind, stable_event_id)
    values (v_external_id, 'utmify', 'chargeback', 'chargeback:' || new.id::text)
    on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.record_external_order_effects() from public, anon, authenticated;
grant execute on function public.record_external_order_effects() to service_role;
create trigger record_external_order_effects after update on public.orders for each row execute function public.record_external_order_effects();
