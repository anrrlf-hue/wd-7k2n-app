alter table public.undon_support add column if not exists category text not null default 'other' check (category in ('reading','profile','payment','other'));
create table if not exists public.undon_support_replies (
 id uuid primary key default gen_random_uuid(),
 ticket_id uuid not null references public.undon_support(id) on delete cascade,
 reply text not null check (char_length(reply) between 1 and 4000),
 author_id uuid not null,
 created_at timestamptz not null default now()
);
alter table public.undon_support_replies enable row level security;
revoke all on public.undon_support_replies from public,anon,authenticated;
grant select on public.undon_support_replies to authenticated;
grant select,insert on public.undon_support_replies to service_role;
create policy owner_support_reply_read on public.undon_support_replies for select to authenticated using (exists(select 1 from public.undon_support t where t.id=ticket_id and t.owner_id=(select auth.uid())));
create or replace function public.undon_submit_support_reply(p_ticket uuid,p_author uuid,p_reply text) returns uuid language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_id uuid;
begin
 if p_reply is null or char_length(trim(p_reply)) not between 1 and 4000 then raise exception 'INVALID_REPLY';end if;
 perform 1 from public.undon_support where id=p_ticket for update;
 if not found then raise exception 'TICKET_NOT_FOUND';end if;
 insert into public.undon_support_replies(ticket_id,author_id,reply) values(p_ticket,p_author,trim(p_reply)) returning id into v_id;
 update public.undon_support set state='resolved' where id=p_ticket;
 return v_id;
end;$$;
revoke execute on function public.undon_submit_support_reply(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.undon_submit_support_reply(uuid,uuid,text) to service_role;