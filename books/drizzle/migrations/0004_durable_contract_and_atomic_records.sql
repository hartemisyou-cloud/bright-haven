alter table public.orders add column contract_snapshot jsonb not null default '{}'::jsonb;
create function public.capture_contract_snapshot() returns trigger language plpgsql set search_path=public as $$
begin
 if tg_op = 'UPDATE' then
   if new.contract_snapshot is distinct from old.contract_snapshot then raise exception 'contract snapshot is immutable'; end if;
 else
   new.contract_snapshot := jsonb_build_object(
     'merchant', (select to_jsonb(m) - 'updated_by' from public.merchant_settings m where m.id),
     'policies', coalesce((select jsonb_agg(jsonb_build_object('slug',p.slug,'title',p.title,'body',p.body,'version',p.version) order by position) from public.policies p),'[]'::jsonb)
   );
 end if;
 return new;
end $$;
create trigger orders_contract_snapshot before insert or update on public.orders for each row execute function public.capture_contract_snapshot();
revoke execute on function public.capture_contract_snapshot() from public, anon, authenticated;

create function public.publish_policy(p_slug text,p_title text,p_summary text,p_body text,p_admin uuid,p_expected_version integer)
returns integer language plpgsql set search_path=public as $$
declare p public.policies; v integer;
begin
 select * into p from public.policies where slug=p_slug for update;
 if not found then raise exception 'Policy not found'; end if;
 if p.version <> p_expected_version then raise exception 'The policy changed. Reload before saving.'; end if;
 v:=p.version+1;
 insert into public.policy_versions(slug,version,title,body,published_by) values(p_slug,v,p_title,p_body,p_admin);
 update public.policies set title=p_title,summary=p_summary,body=p_body,version=v,updated_at=now(),updated_by=p_admin where slug=p_slug;
 return v;
end $$;
revoke execute on function public.publish_policy(text,text,text,text,uuid,integer) from public,anon,authenticated;
grant execute on function public.publish_policy(text,text,text,text,uuid,integer) to service_role;

create function public.replace_kit_members(p_kit text,p_members text[]) returns integer language plpgsql set search_path=public as $$
declare p public.products;
begin
 select * into p from public.products where sku=p_kit for update;
 if not found or p.kind<>'kit' then raise exception 'Kit not found'; end if;
 if p.sales_enabled then raise exception 'Close sales before changing kit contents'; end if;
 if cardinality(p_members)<2 or cardinality(p_members)>6 then raise exception 'A kit holds 2 to 6 books'; end if;
 if (select count(distinct m) from unnest(p_members) m)<>cardinality(p_members) then raise exception 'Duplicate members'; end if;
 if (select count(*) from public.products where sku=any(p_members) and kind='book')<>cardinality(p_members) then raise exception 'Every member must be an existing book'; end if;
 delete from public.kit_items where kit_sku=p_kit;
 insert into public.kit_items(kit_sku,book_sku,position) select p_kit,m,ord from unnest(p_members) with ordinality as x(m,ord);
 return cardinality(p_members);
end $$;
revoke execute on function public.replace_kit_members(text,text[]) from public,anon,authenticated;
grant execute on function public.replace_kit_members(text,text[]) to service_role;

create function public.record_download(p_user uuid,p_sku text,p_format text,p_order uuid) returns boolean language plpgsql set search_path=public as $$
declare o public.orders;
begin
 select * into o from public.orders where id=p_order for update;
 if not found or o.user_id<>p_user or o.status not in ('paid','partially_refunded') then return false; end if;
 if not exists (select 1 from public.library_items l left join public.order_items i on i.id=l.order_item_id
   where l.user_id=p_user and l.sku=p_sku and l.order_id=p_order and l.revoked_at is null and i.refunded_at is null) then return false; end if;
 if not exists(select 1 from public.book_assets where sku=p_sku and format=p_format) then return false; end if;
 insert into public.download_events(user_id,sku,format,order_id) values(p_user,p_sku,p_format,p_order);
 update public.orders set first_download_at=coalesce(first_download_at,now()) where id=p_order;
 return true;
end $$;
revoke execute on function public.record_download(uuid,text,text,uuid) from public,anon,authenticated;
grant execute on function public.record_download(uuid,text,text,uuid) to service_role;