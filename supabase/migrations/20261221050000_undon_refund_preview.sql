
create table if not exists public.undon_refund_preview_cases (
 id uuid primary key default gen_random_uuid(),
 scope text not null check(scope in ('fixture','account')),
 owner_id uuid not null,
 source_order_id uuid,
 product text not null,
 nominal_amount integer not null check(nominal_amount>0),
 refunded_amount integer not null default 0 check(refunded_amount>=0 and refunded_amount<=nominal_amount),
 grant_active boolean not null default true,
 original_text text not null default '',
 requests jsonb not null default '[]'::jsonb check(jsonb_typeof(requests)='array'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check((scope='fixture' and source_order_id is null) or (scope='account' and source_order_id is not null)),
 check(grant_active=(refunded_amount<nominal_amount))
);
create unique index if not exists undon_refund_preview_source_order on public.undon_refund_preview_cases(source_order_id) where scope='account';
create index if not exists undon_refund_preview_owner on public.undon_refund_preview_cases(scope,owner_id,created_at desc);
alter table public.undon_refund_preview_cases enable row level security;
revoke all on public.undon_refund_preview_cases from public, anon, authenticated;
grant select,insert,update on public.undon_refund_preview_cases to service_role;
create or replace function public.undon_refund_preview_action(p_actor uuid,p_role text,p_action text,p_payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare
  c public.undon_refund_preview_cases%rowtype;
  r jsonb; idx integer; amt integer; why text; decision text;
  is_fixture boolean:=p_role in ('fixture_customer','fixture_admin');
  is_admin boolean:=p_role in ('fixture_admin','account_admin');
  scope_name text:=case when p_role in ('fixture_customer','fixture_admin') then 'fixture' else 'account' end;
begin
  if p_actor is null or p_role not in ('fixture_customer','fixture_admin','account_customer','account_admin') then raise exception 'ROLE_DENIED'; end if;
  if p_action='list' then
    return jsonb_build_object('cases',coalesce((select jsonb_agg(to_jsonb(q)-'original_text' order by q.created_at desc) from (select * from public.undon_refund_preview_cases where scope=scope_name and (p_role='account_admin' or owner_id=p_actor) order by created_at desc limit 100) q),'[]'::jsonb),'charged',false);
  end if;
  if p_action='create' then
    if is_admin then raise exception 'ROLE_DENIED'; end if;
    if is_fixture then
      if (select count(*) from public.undon_refund_preview_cases where scope='fixture' and owner_id=p_actor)>=20 then raise exception 'FIXTURE_LIMIT'; end if;
      insert into public.undon_refund_preview_cases(scope,owner_id,product,nominal_amount,original_text)
      values('fixture',p_actor,'life',29900,'검수용 평생사주 본편입니다. 이 원고는 환불 후에도 보존됩니다.') returning * into c;
    else
      -- Existing preview-test orders are only referenced. Never charge or modify them.
      if not exists(select 1 from public.undon_orders o where o.id=(p_payload->>'order_id')::uuid and o.owner_id=p_actor and o.mode='preview-test' and o.state='approved' and o.product=p_payload->>'product') then raise exception 'ORDER_ACCESS_DENIED'; end if;
      amt:=(p_payload->>'amount')::integer;
      if amt is null or amt<=0 or amt>1000000 then raise exception 'INVALID_AMOUNT'; end if;
      insert into public.undon_refund_preview_cases(scope,owner_id,source_order_id,product,nominal_amount,original_text)
      values('account',p_actor,(p_payload->>'order_id')::uuid,p_payload->>'product',amt,'') on conflict (source_order_id) where scope='account' do nothing returning * into c;
      if c.id is null then select * into c from public.undon_refund_preview_cases where source_order_id=(p_payload->>'order_id')::uuid and owner_id=p_actor and scope='account'; end if;
    end if;
    return jsonb_build_object('case',to_jsonb(c)-'original_text','charged',false);
  end if;
  select * into c from public.undon_refund_preview_cases where id=(p_payload->>'case_id')::uuid and scope=scope_name and (p_role='account_admin' or owner_id=p_actor) for update;
  if not found then raise exception 'CASE_ACCESS_DENIED'; end if;
  if p_action='read' then
    if is_admin or not is_fixture then raise exception 'ROLE_DENIED'; end if;
    return jsonb_build_object('unlocked',c.grant_active,'body',case when c.grant_active then c.original_text else null end,'charged',false);
  elsif p_action='request' then
    if is_admin then raise exception 'ROLE_DENIED'; end if;
    if not c.grant_active then raise exception 'ALREADY_REFUNDED'; end if;
    if exists(select 1 from jsonb_array_elements(c.requests) e where e->>'status'='pending') then raise exception 'PENDING_REQUEST_EXISTS'; end if;
    if jsonb_array_length(c.requests)>=50 then raise exception 'REQUEST_LIMIT'; end if;
    amt:=(p_payload->>'amount')::integer; why:=trim(coalesce(p_payload->>'reason',''));
    if amt is null or amt<=0 or amt>c.nominal_amount-c.refunded_amount then raise exception 'INVALID_REFUND_AMOUNT'; end if;
    if char_length(why)<1 or char_length(why)>1000 then raise exception 'INVALID_REASON'; end if;
    r:=jsonb_build_object('id',gen_random_uuid(),'amount',amt,'reason',why,'status','pending','requested_at',now(),'requested_by',p_actor);
    update public.undon_refund_preview_cases set requests=requests||jsonb_build_array(r),updated_at=now() where id=c.id returning * into c;
  elsif p_action='decide' then
    if not is_admin then raise exception 'ROLE_DENIED'; end if;
    select ord::integer-1,e into idx,r from jsonb_array_elements(c.requests) with ordinality t(e,ord) where e->>'id'=p_payload->>'request_id';
    if idx is null or r->>'status'<>'pending' then raise exception 'REQUEST_NOT_PENDING'; end if;
    decision:=p_payload->>'decision'; why:=trim(coalesce(p_payload->>'note',''));
    if decision is null or decision not in ('approve','reject') or char_length(why)<1 or char_length(why)>1000 then raise exception 'INVALID_DECISION'; end if;
    amt:=case when decision='approve' then (p_payload->>'amount')::integer else 0 end;
    if amt is null or amt<0 or (decision='approve' and amt=0) or amt>(r->>'amount')::integer or amt>c.nominal_amount-c.refunded_amount then raise exception 'INVALID_REFUND_AMOUNT'; end if;
    r:=r||jsonb_build_object('status',case when decision='approve' then 'approved' else 'rejected' end,'processed_amount',amt,'note',why,'decided_at',now(),'decided_by',p_actor,'actual_charge',0,'actual_refund',0);
    update public.undon_refund_preview_cases set requests=jsonb_set(requests,array[idx::text],r),refunded_amount=refunded_amount+amt,grant_active=(refunded_amount+amt<nominal_amount),updated_at=now() where id=c.id returning * into c;
  else raise exception 'INVALID_ACTION';
  end if;
  return jsonb_build_object('case',to_jsonb(c)-'original_text','charged',false,'actualRefund',0);
end;
$$;
revoke execute on function public.undon_refund_preview_action(uuid,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.undon_refund_preview_action(uuid,text,text,jsonb) to service_role;
