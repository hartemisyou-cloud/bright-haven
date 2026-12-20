
-- 1. Company telephone and country (empty until the owner fills them).
alter table public.merchant_settings
  add column business_phone text not null default '',
  add column business_country text not null default '';
alter table public.merchant_settings
  add constraint merchant_settings_phone check (business_phone = '' or business_phone ~ '^\+?[0-9][0-9 ().-]{5,28}$'),
  add constraint merchant_settings_country check (business_country ~ '^([A-Z]{2})?$');

-- Editor ids are internal: visitors may read the published columns only.
revoke select on public.merchant_settings from anon, authenticated;
grant select (id, legal_name, trading_name, registration_number, tax_number, registered_address, support_email,
  privacy_email, governing_law, about, eligible_countries, business_phone, business_country, updated_at)
  on public.merchant_settings to anon, authenticated;
revoke select on public.policies from anon, authenticated;
grant select (slug, title, summary, body, version, position, updated_at) on public.policies to anon, authenticated;
revoke select on public.policy_versions from anon, authenticated;
grant select (slug, version, title, body, published_at) on public.policy_versions to anon, authenticated;

-- 2. Private configuration, never readable from the browser.
create table public.merchant_private (
  id boolean primary key default true,
  stripe_account_country text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint merchant_private_singleton check (id),
  constraint merchant_private_country check (stripe_account_country ~ '^([A-Z]{2})?$')
);
alter table public.merchant_private enable row level security;
revoke all on public.merchant_private from public, anon, authenticated;
grant all on public.merchant_private to service_role;
insert into public.merchant_private (id) values (true);

-- 3. First download per title, and a claim taken before a card is captured.
alter table public.orders
  add column title_first_downloads jsonb not null default '{}'::jsonb,
  add column capture_claimed_at timestamptz;
comment on column public.orders.title_first_downloads is 'Map of title SKU to the time of its first download from this order.';
comment on column public.orders.first_download_at is 'First download of any title. Rights are assessed per title: see title_first_downloads.';
update public.orders o set title_first_downloads = d.m
from (select order_id, jsonb_object_agg(sku, first_at) as m
      from (select order_id, sku, min(created_at) as first_at from public.download_events where order_id is not null group by order_id, sku) e
      group by order_id) d
where d.order_id = o.id;

create or replace function public.record_download(p_user uuid, p_sku text, p_format text, p_order uuid)
returns boolean language plpgsql set search_path to 'public' as $fn$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if not found or o.user_id <> p_user or o.status not in ('paid', 'partially_refunded') then return false; end if;
  if not exists (select 1 from public.library_items l left join public.order_items i on i.id = l.order_item_id
    where l.user_id = p_user and l.sku = p_sku and l.order_id = p_order and l.revoked_at is null and i.refunded_at is null) then return false; end if;
  if not exists (select 1 from public.book_assets where sku = p_sku and format = p_format) then return false; end if;
  insert into public.download_events (user_id, sku, format, order_id) values (p_user, p_sku, p_format, p_order);
  update public.orders set first_download_at = coalesce(first_download_at, now()),
    title_first_downloads = case when title_first_downloads ? p_sku then title_first_downloads
                                 else title_first_downloads || jsonb_build_object(p_sku, now()) end
  where id = p_order;
  return true;
end $fn$;

-- Two orders of one account must not both be captured for the same title.
create function public.claim_order_capture(p_order_id uuid)
returns text language plpgsql set search_path to 'public' as $fn$
declare o public.orders; v_skus text[];
begin
  select * into o from public.orders where id = p_order_id;
  if not found then raise exception 'order not found'; end if;
  perform pg_advisory_xact_lock(hashtextextended(o.user_id::text, 0));
  select * into o from public.orders where id = p_order_id for update;
  if o.capture_claimed_at is not null or o.status in ('paid', 'partially_refunded', 'refunded') then return 'ok'; end if;
  select coalesce(array_agg(distinct m.sku), '{}') into v_skus
  from public.order_items oi cross join lateral unnest(oi.licensed_skus) as m(sku) where oi.order_id = o.id;
  if exists (select 1 from public.library_items l
             where l.user_id = o.user_id and l.sku = any (v_skus) and l.revoked_at is null and l.order_id is distinct from o.id)
     or exists (select 1 from public.orders x join public.order_items xi on xi.order_id = x.id
                where x.user_id = o.user_id and x.id <> o.id and x.status = 'pending'
                  and x.capture_claimed_at > now() - interval '7 days' and xi.licensed_skus && v_skus)
  then return 'overlap'; end if;
  update public.orders set capture_claimed_at = now() where id = o.id;
  return 'ok';
end $fn$;

create or replace function public.fulfil_order(p_order_id uuid, p_payment_intent text, p_billing_country text, p_card_country text)
returns text language plpgsql set search_path to 'public' as $fn$
declare o public.orders; v_dupes text[];
begin
  select * into o from public.orders where id = p_order_id;
  if not found then raise exception 'order not found'; end if;
  perform pg_advisory_xact_lock(hashtextextended(o.user_id::text, 0));
  select * into o from public.orders where id = p_order_id for update;
  -- A replayed payment never grants again, so a refunded licence is never reopened by it.
  if o.status in ('paid', 'partially_refunded', 'refunded') then return 'already'; end if;
  select array_agg(distinct m.sku order by m.sku) into v_dupes
  from public.order_items oi cross join lateral unnest(oi.licensed_skus) as m(sku)
  join public.library_items l on l.user_id = o.user_id and l.sku = m.sku and l.revoked_at is null and l.order_id is distinct from o.id
  where oi.order_id = o.id;
  update public.orders set status = 'paid', paid_at = now(), stripe_payment_intent_id = p_payment_intent,
    billing_country = p_billing_country, card_country = p_card_country, failure_reason = null,
    needs_review = needs_review or v_dupes is not null,
    review_note = case when v_dupes is not null
      then 'Paid for titles the account already holds from another order (' || array_to_string(v_dupes, ', ') || '). No second licence was granted; refund the duplicate.'
      else review_note end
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
end $fn$;

-- Only refunds that Stripe has confirmed (succeeded) count. Pending, failed and cancelled refunds
-- change nothing, and only licences granted by this order can be revoked.
create or replace function public.apply_order_refund(p_order_id uuid, p_refunded_cents integer)
returns text language plpgsql set search_path to 'public' as $fn$
declare
  o public.orders;
  v_confirmed integer;
  v_new integer;
  v_items uuid[];
  v_unmapped boolean;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'order not found'; end if;
  if o.status not in ('paid', 'partially_refunded', 'refunded') then return 'not_paid'; end if;
  select coalesce(sum(r.amount_cents), 0) into v_confirmed
  from public.refunds r where r.order_id = o.id and r.status = 'succeeded';
  v_new := greatest(o.refunded_cents, least(coalesce(p_refunded_cents, 0), v_confirmed, o.total_cents));
  if v_new <= 0 then return 'none'; end if;
  if v_new >= o.total_cents then
    update public.orders set status = 'refunded', refunded_cents = v_new where id = o.id;
    update public.order_items set refunded_at = coalesce(refunded_at, now()) where order_id = o.id;
    update public.library_items set revoked_at = now(), revoke_reason = 'refunded' where order_id = o.id and revoked_at is null;
    return 'refunded';
  end if;
  select coalesce(array_agg(distinct i), '{}') into v_items
  from public.refunds r, unnest(r.order_item_ids) i
  where r.order_id = o.id and r.status = 'succeeded';
  select exists (select 1 from public.refunds r where r.order_id = o.id and r.status = 'succeeded'
                 and cardinality(r.order_item_ids) = 0) into v_unmapped;
  update public.order_items set refunded_at = coalesce(refunded_at, now()) where order_id = o.id and id = any (v_items);
  update public.library_items set revoked_at = now(), revoke_reason = 'refunded'
    where order_id = o.id and order_item_id = any (v_items) and revoked_at is null;
  update public.orders set status = 'partially_refunded', refunded_cents = v_new,
    needs_review = needs_review or v_unmapped,
    review_note = case when v_unmapped then 'A partial refund was confirmed outside the admin panel. No title was revoked for it; decide which titles it covers.' else review_note end
  where id = o.id;
  return 'partially_refunded';
end $fn$;

-- Reserves a refund for whole order items. Overlapping or excessive requests are refused.
create function public.reserve_refund(p_order_id uuid, p_item_ids uuid[], p_reason text, p_admin uuid)
returns table (refund_id uuid, amount_cents integer) language plpgsql set search_path to 'public' as $fn$
declare
  o public.orders;
  v_open integer;
  v_remaining integer;
  v_amount integer;
  v_id uuid;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'RF_NO_ORDER'; end if;
  if o.status not in ('paid', 'partially_refunded') or o.stripe_payment_intent_id is null or o.livemode then raise exception 'RF_NOT_REFUNDABLE'; end if;
  -- A request that never reached Stripe no longer blocks a new one.
  update public.refunds r set status = 'canceled'
    where r.order_id = o.id and r.status = 'requested' and r.stripe_refund_id is null and r.created_at < now() - interval '15 minutes';
  if coalesce(cardinality(p_item_ids), 0) = 0 or exists (
    select 1 from unnest(p_item_ids) i
    where not exists (select 1 from public.order_items oi where oi.id = i and oi.order_id = o.id and oi.refunded_at is null)
  ) then raise exception 'RF_ITEMS'; end if;
  if exists (select 1 from public.refunds r where r.order_id = o.id
             and r.status in ('requested', 'pending', 'succeeded') and r.order_item_ids && p_item_ids) then
    raise exception 'RF_REFUND_IN_PROGRESS';
  end if;
  select coalesce(sum(r.amount_cents), 0) into v_open from public.refunds r
    where r.order_id = o.id and r.status in ('requested', 'pending', 'succeeded');
  v_remaining := o.total_cents - greatest(o.refunded_cents, v_open);
  select least(v_remaining, coalesce(sum(oi.price_cents), 0))::integer into v_amount
    from public.order_items oi where oi.order_id = o.id and oi.id = any (p_item_ids);
  if v_amount <= 0 then raise exception 'RF_NOTHING_LEFT'; end if;
  insert into public.refunds (order_id, amount_cents, status, order_item_ids, reason, created_by)
    values (o.id, v_amount, 'requested', p_item_ids, coalesce(p_reason, ''), p_admin) returning id into v_id;
  return query select v_id, v_amount;
end $fn$;

revoke all on function public.claim_order_capture(uuid) from public, anon, authenticated;
revoke all on function public.reserve_refund(uuid, uuid[], text, uuid) from public, anon, authenticated;
grant execute on function public.claim_order_capture(uuid) to service_role;
grant execute on function public.reserve_refund(uuid, uuid[], text, uuid) to service_role;

-- 4. Self-test on synthetic rows; everything inside is rolled back.
do $test$
declare
  u uuid := gen_random_uuid();
  a uuid; b uuid; c uuid; d uuid; e uuid; f uuid;
  ia1 uuid; ia2 uuid; ib uuid;
  rid uuid; r text; n integer; amt integer; hit boolean;
begin
  insert into public.orders (user_id, status, total_cents, order_number, idempotency_key, customer_email, country, stripe_payment_intent_id)
    values (u, 'pending', 27000, 'RFO-SELFTEST-A', 'selftest-a', 'selftest@example.invalid', 'US', 'pi_selftest_a') returning id into a;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus) values (a, 'RF-001', 'book', 2000, 'book', '{RF-001}') returning id into ia1;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus) values (a, 'RF-K01', 'kit', 25000, 'kit', '{RF-003,RF-004}') returning id into ia2;
  insert into public.orders (user_id, status, total_cents, order_number, idempotency_key, customer_email, country, stripe_payment_intent_id)
    values (u, 'pending', 3000, 'RFO-SELFTEST-B', 'selftest-b', 'selftest@example.invalid', 'US', 'pi_selftest_b') returning id into b;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus) values (b, 'RF-002', 'book', 3000, 'book', '{RF-002}') returning id into ib;

  if public.claim_order_capture(a) <> 'ok' or public.fulfil_order(a, 'pi_selftest_a', 'US', 'US') <> 'fulfilled' then raise exception 'selftest 0a'; end if;
  if public.fulfil_order(b, 'pi_selftest_b', 'US', 'US') <> 'fulfilled' then raise exception 'selftest 0b'; end if;
  select count(*) into n from public.library_items where user_id = u and revoked_at is null;
  if n <> 4 then raise exception 'selftest 0: % licences', n; end if;

  -- 1. A pending refund revokes nothing.
  insert into public.refunds (order_id, amount_cents, status, order_item_ids, stripe_refund_id) values (a, 25000, 'pending', array[ia2], 're_selftest_1') returning id into rid;
  r := public.apply_order_refund(a, 25000);
  select count(*) into n from public.library_items where user_id = u and revoked_at is null;
  if r <> 'none' or n <> 4 or (select status from public.orders where id = a) <> 'paid' then raise exception 'selftest 1: % %', r, n; end if;

  -- 2. A failed refund revokes nothing.
  update public.refunds set status = 'failed' where id = rid;
  r := public.apply_order_refund(a, 25000);
  select count(*) into n from public.library_items where user_id = u and revoked_at is null;
  if r <> 'none' or n <> 4 or (select refunded_cents from public.orders where id = a) <> 0 then raise exception 'selftest 2: % %', r, n; end if;

  -- 3. Once confirmed, the kit's titles are revoked and nothing else.
  update public.refunds set status = 'succeeded' where id = rid;
  r := public.apply_order_refund(a, 25000);
  if r <> 'partially_refunded'
     or (select array_agg(sku order by sku) from public.library_items where user_id = u and revoked_at is null) <> array['RF-001', 'RF-002']
     or (select refunded_cents from public.orders where id = a) <> 25000 then raise exception 'selftest 3: %', r; end if;

  -- 4. A replayed payment or refund changes nothing.
  if public.fulfil_order(a, 'pi_selftest_a', 'US', 'US') <> 'already' or public.apply_order_refund(a, 25000) <> 'partially_refunded' then raise exception 'selftest 4'; end if;
  select count(*) into n from public.library_items where user_id = u and revoked_at is null;
  if n <> 2 or (select refunded_cents from public.orders where id = a) <> 25000 then raise exception 'selftest 4: %', n; end if;

  -- 5. A confirmed partial refund with no titles attached revokes nothing and asks for review.
  insert into public.refunds (order_id, amount_cents, status, stripe_refund_id) values (b, 1000, 'succeeded', 're_selftest_2');
  r := public.apply_order_refund(b, 1000);
  if r <> 'partially_refunded' or not (select needs_review from public.orders where id = b)
     or not exists (select 1 from public.library_items where user_id = u and sku = 'RF-002' and revoked_at is null) then raise exception 'selftest 5: %', r; end if;

  -- 6. Overlapping refund requests: the second one is refused, and the amount never exceeds what is left.
  select t.refund_id, t.amount_cents into rid, amt from public.reserve_refund(b, array[ib], 'selftest', null) t;
  if amt <> 2000 then raise exception 'selftest 6: amount %', amt; end if;
  hit := false;
  begin
    perform public.reserve_refund(b, array[ib], 'selftest', null);
  exception when others then hit := sqlerrm = 'RF_REFUND_IN_PROGRESS';
  end;
  if not hit then raise exception 'selftest 6: overlap accepted'; end if;

  -- 7. A full refund of one order leaves the titles of the other order alone.
  insert into public.refunds (order_id, amount_cents, status, order_item_ids, stripe_refund_id) values (a, 2000, 'succeeded', array[ia1], 're_selftest_3');
  r := public.apply_order_refund(a, 27000);
  if r <> 'refunded' or (select array_agg(sku order by sku) from public.library_items where user_id = u and revoked_at is null) <> array['RF-002'] then raise exception 'selftest 7: %', r; end if;
  if public.fulfil_order(a, 'pi_selftest_a', 'US', 'US') <> 'already' then raise exception 'selftest 7: replay'; end if;
  if exists (select 1 from public.library_items where user_id = u and sku = 'RF-001' and revoked_at is null) then raise exception 'selftest 7: refunded licence reopened'; end if;

  -- 8. Overlapping orders: a title already held, or being captured in another order, is not captured again.
  insert into public.orders (user_id, status, total_cents, order_number, idempotency_key, customer_email, country) values (u, 'pending', 3000, 'RFO-SELFTEST-C', 'selftest-c', 'selftest@example.invalid', 'US') returning id into c;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus) values (c, 'RF-002', 'book', 3000, 'book', '{RF-002}');
  if public.claim_order_capture(c) <> 'overlap' then raise exception 'selftest 8: owned title claimed'; end if;
  insert into public.orders (user_id, status, total_cents, order_number, idempotency_key, customer_email, country) values (u, 'pending', 5000, 'RFO-SELFTEST-D', 'selftest-d', 'selftest@example.invalid', 'US') returning id into d;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus) values (d, 'RF-005', 'book', 5000, 'book', '{RF-005}');
  insert into public.orders (user_id, status, total_cents, order_number, idempotency_key, customer_email, country) values (u, 'pending', 25000, 'RFO-SELFTEST-E', 'selftest-e', 'selftest@example.invalid', 'US') returning id into e;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus) values (e, 'RF-K01', 'kit', 25000, 'kit', '{RF-003,RF-004,RF-005}');
  if public.claim_order_capture(d) <> 'ok' or public.claim_order_capture(d) <> 'ok' or public.claim_order_capture(e) <> 'overlap' then raise exception 'selftest 8: overlapping claim'; end if;
  -- Should both be captured anyway, no second licence is granted and the order is flagged.
  if public.fulfil_order(d, 'pi_selftest_d', 'US', 'US') <> 'fulfilled' or public.fulfil_order(e, 'pi_selftest_e', 'US', 'US') <> 'fulfilled' then raise exception 'selftest 8: fulfil'; end if;
  if not (select needs_review from public.orders where id = e)
     or (select order_id from public.library_items where user_id = u and sku = 'RF-005') <> d then raise exception 'selftest 8: duplicate licence'; end if;

  -- 9. A refunded title can be bought again in a new order.
  insert into public.orders (user_id, status, total_cents, order_number, idempotency_key, customer_email, country) values (u, 'pending', 2000, 'RFO-SELFTEST-F', 'selftest-f', 'selftest@example.invalid', 'US') returning id into f;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus) values (f, 'RF-001', 'book', 2000, 'book', '{RF-001}');
  if public.claim_order_capture(f) <> 'ok' or public.fulfil_order(f, 'pi_selftest_f', 'US', 'US') <> 'fulfilled' then raise exception 'selftest 9: fulfil'; end if;
  if (select order_id from public.library_items where user_id = u and sku = 'RF-001' and revoked_at is null) <> f then raise exception 'selftest 9'; end if;

  raise exception 'RF_SELFTEST_OK';
exception when others then
  if sqlerrm <> 'RF_SELFTEST_OK' then raise; end if;
end $test$;

-- 5. Policy wording: withdrawal assessed per title, final prices, no unproven ownership claim, shop name.
do $pub$
declare p record;
begin
  for p in select * from (values
    ('terms-of-sale', $pol$
## The seller

The seller is:

- Name: {{legal_name}}
- Address: {{registered_address}}
- Country: {{business_country}}
- Registration number: {{registration_number}}
- Tax number: {{tax_number}}
- Email: {{support_email}}
- Telephone: {{business_phone}}

You can also reach us through the [Contact Us](/contact) page.

## What we sell

We sell digital books only: workbooks and writing workshops supplied as PDF and EPUB files, and kits, which are sets of several of those books sold together. Nothing physical is sent to you.

The titles in Fiction & Writing are writing workshops. Their exercises come with review notes rather than a single correct answer.

## Price

- Every title has one fixed price in US dollars, shown on its page. There are no editions, variants or quantities.
- There is no shipping charge, because nothing is shipped.
- The price shown is the final price in US dollars. Where a tax applies to your purchase, it is included in that price. Nothing is added at checkout.
- You are always charged in US dollars. Your bank or card issuer may charge you for currency conversion or for a foreign transaction. Those charges are set by them, not by us.

## Who can buy

- You must be old enough to enter into a contract where you live.
- We sell only to customers whose billing country is on our list of eligible countries. The current list is: {{eligible_countries}}.
- We do not sell to customers in Brazil, and we do not accept cards issued in Brazil.
- You choose your country before you pay. The country of the billing address you give on the payment page must be the same country. If it is different, or is not on the list, we cancel the card authorisation and you are not charged.

## How an order works

- You add titles to your bag and sign in.
- At checkout you choose your country and give the two confirmations described under "Right of withdrawal" below.
- You pay on a secure page hosted by Stripe. At that moment your card is authorised: the amount is reserved, not yet taken.
- We then check the order: the amount, the currency, the billing country and that it belongs to your account. If everything is in order we take the payment. If not, we release the authorisation and nothing is charged. A released authorisation can take some days to disappear from your statement, depending on your bank.
- The contract between us is made when we confirm the payment. The order then shows as Paid, the titles appear in [My Library](/library), and we send a confirmation to your email address with the order details and the confirmations you gave.

You can hold one licence for each title on an account. You cannot buy a title you already own, and a bag cannot contain a kit together with a book that is inside it.

## Delivery

Delivery is described in the [Digital Delivery Policy](/policies/digital-delivery).

## Right of withdrawal

If you are a consumer living in the European Union or the United Kingdom, you normally have 14 days from the day the contract is made to withdraw from a purchase without giving a reason.

Our books are digital content that is not supplied on a physical medium. For that reason, before you pay we ask you for two separate confirmations, neither of which is ticked in advance:

- that you expressly ask us to make the books available immediately, before the withdrawal period has ended; and
- that you acknowledge that, once you start downloading a title, you may lose the right of withdrawal for that title, but only where the applicable law permits and all its conditions are met.

We record both confirmations, the version of the text you were shown, and the date and time of the first download of each title.

How downloading affects the right:

- Making a book available in your library does not affect your right. A link or a button is not a download.
- Each title is considered separately. Downloading one title does not affect your right to withdraw from the other titles in the same order that you have not downloaded. This also applies to the books inside a kit.
- For a title you have started to download, the right of withdrawal may have ended, but only where the law that applies to you permits it, you validly gave both confirmations, and we sent you the confirmation of your contract. Where any of these is missing, your right continues.
- We never refuse a withdrawal automatically. Every notice is recorded, acknowledged and assessed by a person, and we tell you the outcome and the reason in writing.

To withdraw, use the [Withdraw from contract here](/withdraw) page, or send us any other clear statement of your decision. We confirm receipt by email with the date and a reference number. Where the withdrawal applies, we refund the price of the titles concerned within 14 days of receiving your notice, to the payment method you used, without any fee.

A kit is sold at one price. If a withdrawal concerns only some of the books in a kit, we handle it individually: we agree the amount with you, and any change to your access is made by our staff. It is not automatic.

If you live elsewhere, any cancellation rights the law of your country gives you still apply. Nothing in this section takes away a right that the mandatory law of your country gives you.

## Faulty or missing content

Digital content must be as described, complete and usable. If a file is damaged, incomplete, cannot be opened in standard PDF or EPUB software, or does not match its description, tell us. We will repair or replace it. If that is not possible within a reasonable time, you are entitled to a price reduction or a refund. See the [Refund & Cancellation Policy](/policies/refunds). These rights exist in addition to the right of withdrawal and are not lost by downloading.

## When we cancel an order

We may cancel an order and refund anything paid if the payment fails our checks, if the billing country is not eligible, if we have good reason to suspect fraud, or if a price was shown that was obviously a mistake. We will tell you by email.

## Liability

Nothing in these terms excludes or limits any liability that cannot be excluded or limited by law, and nothing in them takes away rights you have as a consumer under the mandatory law of the country where you live.

## Law and disputes

Governing law and courts: {{governing_law}}. If you are a consumer, you keep the protection of the mandatory rules of the country where you live.
$pol$),
    ('refunds', $pol$
## Before you are charged

You can leave the payment page at any time without paying. An unpaid checkout expires by itself. If your card was authorised but we do not accept the order, the authorisation is released and nothing is charged.

## Withdrawing within 14 days (EU and UK consumers)

If you are a consumer living in the European Union or the United Kingdom, you normally have 14 days from the contract to withdraw without giving a reason. This is explained in the [Terms of Sale](/policies/terms-of-sale).

- Use the [Withdraw from contract here](/withdraw) page, or tell us in any other clear way.
- We confirm receipt by email with the date and a reference number.
- Where the withdrawal applies, we refund the price of the titles concerned within 14 days of your notice, to the payment method you used, without any fee.
- Access to a refunded title is removed from your library once our payment provider has confirmed the refund. Titles that are not refunded stay in your library.

Each title is considered separately. Downloading one title does not affect your right to withdraw from the other titles in the same order that you have not downloaded. For a title you have started to download, the right may have ended only where the applicable law permits, your express request and acknowledgement were validly given, and the required confirmation of the contract was supplied.

We never refuse a withdrawal notice automatically. Each one is recorded, acknowledged and assessed by a person, and you receive the outcome and the reason in writing. Rights for faulty content and all mandatory rights remain unaffected.

## Faulty, incomplete or wrongly described content

If a file is damaged, incomplete, cannot be opened in standard PDF or EPUB software, or does not match its description, contact us through [Contact Us](/contact) and choose "Faulty or missing content". Tell us the title, the format and what goes wrong.

- First we repair or replace the file, at no cost to you.
- If we cannot do that within a reasonable time, or it would cause you significant inconvenience, you may ask for a price reduction or a refund of that title.

These rights apply whether or not you have downloaded the file.

## Charged twice

If you see more than one charge for the same order, contact us and choose "Charged twice". Give the order number and the dates and amounts of the charges. Once we have confirmed the duplicate, we refund it in full.

A reserved amount that later disappears is an authorisation that was released, not a charge.

## Kits

A kit is sold as one item at one price. If one book in a kit is faulty, we repair or replace that book.

A refund of a whole kit removes access to the books of that kit only. Books you hold from other purchases are not affected.

A refund for only part of a kit is handled individually by our staff. The amount and any change to your access are decided case by case and confirmed to you in writing. It does not happen automatically.

## How refunds are paid

Refunds go back to the payment method used for the order, in US dollars, through our payment provider. How long the money takes to appear depends on your bank or card issuer. We do not charge for refunds. Exchange-rate differences and fees applied by your bank are outside our control.

## Other reasons

For any other request to cancel or be refunded, contact us and explain. We look at each request individually.

## Disputes with your bank

You are free to raise a dispute with your card issuer. We ask you to contact us first, because we can usually resolve the matter faster.

## Your statutory rights

Nothing in this policy refuses a refund or remedy that the law of your country gives you. Where that law gives you more than this policy does, the law applies.
$pol$),
    ('digital-delivery', $pol$
## What is delivered

Each title is delivered as two files: a PDF and an EPUB. A kit delivers the PDF and the EPUB of every book in it. Nothing is posted and there is no shipping charge.

## When

Delivery is immediate once we have confirmed your payment. It does not depend on you returning to this site after paying. If the payment is still being checked, the order shows as "Awaiting payment" and nothing is delivered yet.

## Where

Your books appear in [My Library](/library) in your account. You must be signed in to open it. We also send a confirmation email with a link to your library. The email does not contain the files.

## Downloading

- Each time you press a download button we check that your licence is active and that the order is paid, and then create a private link for that file.
- The link works once and expires after a few minutes. If it has expired, press the button again.
- You can download each file again whenever you need to, for as long as your account and licence exist.

## What you need

- An internet connection to download.
- For the PDF: any standard PDF reader. The PDF has fixed pages and is the format to use for printing.
- For the EPUB: an app or device that opens EPUB files. The EPUB is reflowable, so the text adapts to your screen. Layout-heavy pages such as grids may look different from the PDF.

We cannot test every device and app. If a file does not open in standard software, see "Faulty, incomplete or wrongly described content" in the [Refund & Cancellation Policy](/policies/refunds).

## Corrections

If we correct a file after you bought it, the corrected file replaces the old one in your library. You do not pay again.

## If something goes wrong

If a title you paid for is missing from your library, or a download fails, contact us through [Contact Us](/contact) and choose "Access to my books". Give your order number. We will restore your access.

## The right of withdrawal

Having a book available in your library does not affect a right of withdrawal. We record the first download of each title. A recorded download concerns that title only: it does not affect a right to withdraw from other titles in the order that you have not downloaded. It is evidence that supply of that title started, not an automatic decision on your legal rights; the applicable law and your request are always considered. See the [Terms of Sale](/policies/terms-of-sale).
$pol$),
    ('faq', $pol$
## Can I buy a book now?

Only if the title shows as available and checkout is open. While a title shows "Preview", sales for it are not open. You can keep it in your bag, and nothing is charged.

## What do I get when I buy?

The PDF and the EPUB of the title, under one personal licence. A kit gives you both files for every book in it.

## Do I need an account?

Yes, to buy and to download. Your books are kept in [My Library](/library) in your account.

## How are the books delivered?

Digitally, as soon as your payment is confirmed. Nothing is posted. See the [Digital Delivery Policy](/policies/digital-delivery).

## Which countries can buy?

Only billing addresses in these countries: {{eligible_countries}}. We do not sell to Brazil.

## What currency do I pay in?

US dollars. Your bank may apply its own conversion rate or fee.

## Is tax or shipping added?

Nothing is added at checkout. The price shown is the final price in US dollars and includes taxes where they apply. There is no shipping.

## Can I print the book?

Yes, for your own individual use. Use the PDF for printing. See the [Copyright & Licensing Policy](/policies/copyright-licensing).

## Will the EPUB work on my reader?

The EPUB opens in apps and devices that support the EPUB format. Pages with grids or diagrams are best used in the PDF.

## Do the books have answers?

That depends on the title. The Fiction & Writing titles are writing workshops with review notes, not a single correct answer. For every title, the description, contents and excerpt on its page show what it contains.

## Can I change my mind?

If you are a consumer in the EU or the UK, you normally have 14 days to withdraw. Each title is considered separately: downloading one title does not affect the titles you have not downloaded, and a download can affect the right for that title only where the law permits and the required conditions are met. We never refuse a request automatically, and your other mandatory rights remain. Use the [Withdraw from contract here](/withdraw) page. See the [Refund & Cancellation Policy](/policies/refunds) for everything else, including faulty files.

## I was charged twice. What do I do?

Contact us through [Contact Us](/contact) and choose "Charged twice". A confirmed duplicate is refunded in full.

## I paid but the book is not in my library.

Check the order in [My Account](/account). If it shows as Paid and the title is missing, contact us and choose "Access to my books".

## I bought a book. Can I buy a kit that contains it?

Not on the same account: one licence per title. Contact us if you would like us to look at your case.

## Can I use a book with my class or team?

The licence is personal. Ask us first through [Contact Us](/contact).
$pol$),
    ('privacy', $pol$
## Who is responsible

The controller of your personal data is {{legal_name}}, {{registered_address}}. For privacy questions write to {{privacy_email}}, or use [Contact Us](/contact) and choose "Privacy".

## What we collect and why

**Account.** Your email address, the name you choose to give, and a password. The password is stored only in hashed form by our sign-in service; we cannot read it. We use these to sign you in, to show you your orders and library, and to send account emails such as confirmations and password resets.

**Bag.** The titles you put in your bag. If you are signed in they are saved with your account. If you are not, they are saved only in your browser on your device.

**Orders.** The titles bought, prices, date, order number, the country you chose, the billing country and the country of the card as reported by our payment provider, the status of the payment and of any refund, and the references that link the order to the payment. We use these to perform the contract, to prevent fraud and to keep the records the law requires of a seller.

**Confirmations at checkout.** The exact wording of the two confirmations you gave about immediate delivery and the right of withdrawal, the version of that wording, and the date and time. We keep these as evidence of what was agreed.

**Downloads.** The date and time of each download, the title and the format, and the date and time of the first download of each title. We use this to deliver your books, to answer access problems and as evidence when a withdrawal request is assessed.

**Messages.** What you send through the contact and withdrawal forms: your name, email address, order number if you give one, and your message. We use it to answer you and to keep a record of your request.

**Payment events.** A minimal log of notifications from our payment provider: the type of event, its time and the order it relates to. We do not store your card number, expiry date or security code. They are entered on the payment provider's page and never reach us.

We do not use advertising or analytics trackers, and we do not sell personal data.

## Legal bases

Where the GDPR or the UK GDPR applies, we rely on: performance of a contract (account, orders, delivery, support); legal obligation (transaction and tax records, consumer-law evidence); and legitimate interests (preventing fraud and misuse, keeping the service secure).

## Who receives your data

- **Stripe** processes payments and receives your payment details, billing address and email address directly from you on its own page.
- **Resend** delivers the emails we send you and receives your email address and the content of those emails.
- **Our hosting and database provider** stores the site, your account and your orders on our behalf.
- **Google Fonts** serves the typefaces used on this site. Your browser requests them from Google, which therefore sees your IP address.

These providers may process data outside your country. Where the law requires safeguards for such transfers, they apply the safeguards described in their own terms. We disclose data to authorities only where the law obliges us to.

## Storage on your device

We use your browser's storage to keep you signed in and, if you are not signed in, to remember your bag. This is necessary for the site to work. We set no advertising or analytics cookies.

## How long we keep it

- Account details: for as long as your account exists. You can ask us to close it.
- Order, payment, refund and confirmation records: for as long as your account exists and, after that, for the period the law requires a seller to keep transaction records.
- Download records: for as long as the related order record is kept.
- Messages: for as long as needed to deal with your request and to keep a record of it.
- Payment event log: for as long as the related order record is kept.

We do not yet run automatic deletion on a fixed timetable. Deletion is carried out on request, subject to the records we are legally required to keep.

## Your rights

Depending on where you live, you have the right to ask for access to your data, for a copy of it, for corrections, for erasure, for restriction of processing, and to object to processing based on legitimate interests. To use any of these rights, write to {{privacy_email}} or use [Contact Us](/contact). You also have the right to complain to the data protection authority of the country where you live.

## Changes

If we change this policy, the version number and date at the top of the page change with it.
$pol$),
    ('copyright-licensing', $pol$
## Ownership

The books sold here, together with their text, puzzles, exercises, covers and artwork, are protected by copyright. Buying a book gives you a licence to use it. It does not transfer ownership of the content or of any rights in it.

## Your licence

For each title you buy, you receive one personal licence. It is non-exclusive and cannot be transferred. It lets you:

- download the PDF and the EPUB to devices that you yourself use;
- read and work through the book as often as you like;
- print pages, or the whole book, for your own individual use.

## What the licence does not allow

- Sharing the files, your download links or your account with other people.
- Printing or copying for other people, for a class, a group or an organisation.
- Reselling, renting, lending or giving away the files or printed copies.
- Posting the content, or substantial parts of it, online or in any public place.
- Removing copyright notices, or presenting the content as your own.

If you want to use a title with a class, a group or an organisation, or for any commercial purpose, ask us first through [Contact Us](/contact).

## Your own writing

Anything you write yourself in response to an exercise or workshop prompt is yours.

## Kits

A kit gives you one personal licence for each book in it, on the same terms.

## How long the licence lasts

The licence continues for as long as you comply with it. If an order is refunded, the licence for the refunded titles ends and access to them is removed.

## Exceptions the law gives you

Nothing in this policy limits uses that copyright law allows without permission in the country where you live, such as quotation.

## Reporting infringement

If you believe content on this site infringes your rights, or you find our books shared without permission, tell us through [Contact Us](/contact) and choose "Complaint". Say what the content is and where it appears.
$pol$),
    ('about', $pol$
## What we publish

Rookfold Press offers books you work through with a pencil in hand: puzzle workbooks and writing workshops, in five subjects.

- Mystery & Deduction
- Business & Numbers
- Travel & Maps
- Fiction & Writing
- Patterns & Codes

Each workbook contains 120 activities. The Fiction & Writing titles are writing workshops: their exercises come with review notes rather than a single correct answer. Kits bring several books together.

## How the books are sold

Every title is digital and is supplied as a PDF and an EPUB under one personal licence. See the [Digital Delivery Policy](/policies/digital-delivery) and the [Copyright & Licensing Policy](/policies/copyright-licensing).

## In our own words

{{about}}

## The company

- Operated by: {{legal_name}}
- Trading as: {{trading_name}}
- Registered address: {{registered_address}}
- Country: {{business_country}}
- Registration number: {{registration_number}}
- Tax number: {{tax_number}}
- Contact: {{support_email}}
- Telephone: {{business_phone}}
$pol$),
    ('terms-of-service', $pol$
## Who we are

Rookfold Press is the name of this online bookshop. It is operated by {{legal_name}}, registered at {{registered_address}}, {{business_country}}, registration number {{registration_number}}. You can reach us at {{support_email}} or through the [Contact Us](/contact) page.

## What these terms cover

These terms cover your use of this website and of your account. When you buy something, the [Terms of Sale](/policies/terms-of-sale) also apply. How we handle personal data is described in the [Privacy Policy](/policies/privacy).

## Your account

- You need an account to buy and to download. Browsing the catalogue and keeping a bag do not need one.
- Give an email address you can read. Order confirmations and password resets are sent to it.
- Keep your password to yourself. An account is for one person. Tell us if you think someone else has used yours.
- You can ask us to close your account at any time through [Contact Us](/contact). The Privacy Policy explains what we must keep afterwards.

## Acceptable use

- Do not try to reach files, orders or accounts that are not yours.
- Do not share your download links or your account with other people.
- Do not copy the catalogue or the site in bulk by automated means, and do not interfere with how the site works.
- Do not use a payment method you are not authorised to use.

We may suspend an account that is used in these ways. If we do, we will tell you why, and titles you paid for remain yours to use under their licence unless the law allows us to end it.

## Content

Everything on this site, including the books, their covers and the text of these pages, is protected by copyright. What you may do with a book you buy is set out in the [Copyright & Licensing Policy](/policies/copyright-licensing).

## Availability

We work to keep the site and your library available, but we cannot promise that they will never be interrupted. If you cannot reach a title you have paid for, contact us and we will restore your access.

## Changes to these terms

We may update these terms. The version number and date at the top of this page show which text is current. For a purchase, the terms in force on the day you bought apply.

## Liability

Nothing in these terms excludes or limits any liability that cannot be excluded or limited by law, and nothing in them takes away rights you have as a consumer under the mandatory law of the country where you live.

## Law and disputes

Governing law and courts: {{governing_law}}. If you are a consumer, you keep the protection of the mandatory rules of the country where you live, and you may bring proceedings there wherever the law gives you that right.

## Complaints

Tell us through [Contact Us](/contact) and choose "Complaint". You will receive a reference number, and we will answer in writing.
$pol$),
    ('contact', $pol$
## How to reach us

Use the form on this page. Each message receives a reference number, and we answer by email at the address you give.

- Email: {{support_email}}
- Telephone: {{business_phone}}
- Post: {{legal_name}}, {{registered_address}}, {{business_country}}

## What to tell us

- **Access to my books**: a title is missing from your library or a download fails. Give your order number.
- **Charged twice**: give your order number and the dates and amounts of the charges.
- **Faulty or missing content**: give the title, the format (PDF or EPUB) and what goes wrong.
- **Cancellation or refund**: tell us the order and the reason.
- **Privacy**: a request about your personal data.
- **Complaint**: anything you are unhappy with. We answer in writing.

To withdraw from a purchase within 14 days, use the [Withdraw from contract here](/withdraw) page.

## Before you write

Many questions are answered in the [FAQ](/faq) and in the [Digital Delivery Policy](/policies/digital-delivery).
$pol$)
  ) as t(slug, body) loop
    perform public.publish_policy(p.slug, (select title from public.policies where slug = p.slug),
      (select summary from public.policies where slug = p.slug), p.body, null,
      (select version from public.policies where slug = p.slug));
  end loop;
end $pub$;
