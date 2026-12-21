create or replace function public.undon_refund_preview_revoked(p_owner uuid,p_job text)
returns boolean language sql stable security invoker set search_path=public,pg_temp as $$
 select exists(
  select 1 from public.undon_refund_preview_cases c
  join public.undon_orders o on o.id=c.source_order_id and o.owner_id=c.owner_id
  where c.scope='account' and c.owner_id=p_owner and o.job_id=p_job
    and o.mode='preview-test' and c.grant_active=false
 );
$$;
revoke execute on function public.undon_refund_preview_revoked(uuid,text) from public,anon,authenticated;
grant execute on function public.undon_refund_preview_revoked(uuid,text) to service_role;