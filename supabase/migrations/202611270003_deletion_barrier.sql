create table if not exists public.undon_deletion_requests (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 requested_at timestamptz not null default now()
);
alter table public.undon_deletion_requests enable row level security;
revoke all on public.undon_deletion_requests from anon,authenticated;
grant select on public.undon_deletion_requests to authenticated;
create policy own_deletion_request on public.undon_deletion_requests for select to authenticated using(owner_id=auth.uid());
