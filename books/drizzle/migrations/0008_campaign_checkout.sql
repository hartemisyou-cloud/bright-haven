-- sales channels and terms capture for campaign checkouts started from the foundation

alter table public.orders
  add column channel text not null default 'store',
  add column terms_version text,
  add column terms_accepted_at timestamptz,
  add column terms_snapshot_hash text,
  add constraint orders_channel_check check (channel in ('store', 'owner_test', 'campaign'));

-- orders started from the foundation site, keyed by (source origin, idempotency key)
create or replace function public.create_campaign_order(
  p_order_id uuid,
  p_buyer_id uuid,
  p_public_token text,
  p_source_origin text,
  p_idempotency_key text,
  p_campaign_slug text,
  p_campaign_title text,
  p_ticket_cents integer,
  p_email text,
  p_country text,
  p_billing_country text,
  p_card_country text,
  p_consent jsonb,
  p_checkout_context jsonb,
  p_terms_version text,
  p_terms_accepted_at timestamptz,
  p_terms_snapshot_hash text,
  p_attribution jsonb,
  p_marketing_consent jsonb,
  p_buyer_ip_hash text,
  p_buyer_ua_hash text,
  p_client_ip text,
  p_client_user_agent text
) returns table ("order" public.orders, replayed boolean) language plpgsql set search_path = public as $$
declare
  o public.orders;
  v_existing uuid;
  m public.campaign_ticket_mappings;
  pr public.products;
  v_licensed text[];
  v_files jsonb;
begin
  select ep.order_id into v_existing
  from public.external_purchases ep
  where ep.source_origin = p_source_origin and ep.idempotency_key = p_idempotency_key;
  if found then
    select * into o from public.orders where id = v_existing;
    return query select o, true;
    return;
  end if;
  if p_buyer_ip_hash ~ '^[0-9a-f]{64}$' and not public.consume_external_checkout_rate(p_buyer_ip_hash, 10, 600) then
    raise exception 'RF_RATE_LIMIT';
  end if;
  insert into public.campaigns (slug, title) values (p_campaign_slug, p_campaign_title)
  on conflict (slug) do update set title = excluded.title;
  select * into m from public.campaign_ticket_mappings where ticket_cents = p_ticket_cents;
  if not found or m.sku is null then raise exception 'RF_TICKET_UNMAPPED'; end if;
  select * into pr from public.products where sku = m.sku;
  if not found or not pr.published or not pr.sales_enabled then raise exception 'RF_NOT_FOR_SALE %', m.sku; end if;
  if pr.price_cents <> p_ticket_cents then raise exception 'RF_PRICE_CHANGED %', m.sku; end if;
  if pr.kind = 'kit' then
    select coalesce(array_agg(ki.book_sku order by ki.position), '{}') into v_licensed
    from public.kit_items ki where ki.kit_sku = m.sku;
    if cardinality(v_licensed) < 2 then raise exception 'RF_KIT_INCOMPLETE'; end if;
  else
    v_licensed := array[pr.sku];
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'sku', a.sku, 'format', a.format, 'sha256', a.sha256,
    'bytes', octet_length(a.payload), 'title', bp.title
  ) order by a.sku, a.format), '[]'::jsonb)
    into v_files
  from public.book_assets a join public.products bp on bp.sku = a.sku
  where a.sku = any (v_licensed) and a.format in ('pdf', 'epub');
  if jsonb_array_length(v_files) < 2 then raise exception 'RF_FILES_MISSING'; end if;
  insert into public.orders (id, user_id, status, channel, total_cents, currency, order_number,
                             customer_email, country, billing_country, card_country, consent,
                             checkout_context, terms_version, terms_accepted_at, terms_snapshot_hash)
  values (p_order_id, p_buyer_id, 'pending', 'campaign', p_ticket_cents, 'USD',
          'BHB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
          p_email, p_country, p_billing_country, p_card_country, p_consent, p_checkout_context,
          p_terms_version, p_terms_accepted_at, p_terms_snapshot_hash)
  returning * into o;
  insert into public.order_items (order_id, sku, title, price_cents, kind, licensed_skus, files)
  values (o.id, pr.sku, pr.title, pr.price_cents, pr.kind, v_licensed, v_files);
  insert into public.external_purchases (order_id, public_token, source_origin, idempotency_key,
                                         campaign_slug, ticket_cents, ebook_sku, attribution,
                                         marketing_consent, buyer_ip_hash, buyer_ua_hash,
                                         client_ip, client_user_agent)
  values (o.id, p_public_token, p_source_origin, p_idempotency_key, p_campaign_slug,
          p_ticket_cents, pr.sku, p_attribution, p_marketing_consent,
          p_buyer_ip_hash, p_buyer_ua_hash, p_client_ip, p_client_user_agent);
  return query select o, false;
end $$;
revoke execute on function public.create_campaign_order(uuid, uuid, text, text, text, text, text, integer, text, text, text, text, jsonb, jsonb, text, timestamptz, text, jsonb, jsonb, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_campaign_order(uuid, uuid, text, text, text, text, text, integer, text, text, text, text, jsonb, jsonb, text, timestamptz, text, jsonb, jsonb, text, text, text, text) to service_role;
