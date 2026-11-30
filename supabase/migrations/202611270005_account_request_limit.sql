create table public.undon_request_windows (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 window_start timestamptz not null, requests integer not null
);
alter table public.undon_request_windows enable row level security;
revoke all on public.undon_request_windows from anon,authenticated;
create function public.undon_take_request_slot() returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare who uuid:=auth.uid(); current_row public.undon_request_windows; now_at timestamptz:=clock_timestamp();
begin
 if who is null then return false; end if;
 insert into public.undon_request_windows(owner_id,window_start,requests) values(who,now_at,0) on conflict do nothing;
 select * into current_row from public.undon_request_windows where owner_id=who for update;
 if now_at-current_row.window_start>=interval '60 seconds' then
  update public.undon_request_windows set window_start=now_at,requests=1 where owner_id=who;return true;
 end if;
 if current_row.requests>=6 then return false;end if;
 update public.undon_request_windows set requests=requests+1 where owner_id=who;return true;
end;$$;
revoke all on function public.undon_take_request_slot() from public,anon;
grant execute on function public.undon_take_request_slot() to authenticated;
