-- Preview launch preparation. No existing customer tables are modified.
create table if not exists public.undon_profiles (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 nickname text not null check(length(nickname) between 1 and 80), relationship text not null default 'self',
 birth jsonb not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.undon_consents (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 terms_version text not null, privacy_version text not null, marketing boolean not null default false,
 agreed_at timestamptz not null default now()
);
create table if not exists public.undon_saved_state (
 owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('draft','position')), item_id text not null check(length(item_id) between 1 and 100),
 value jsonb not null check(octet_length(value::text)<60000), updated_at timestamptz not null default now(),
 primary key(owner_id,kind,item_id)
);
create table if not exists public.undon_reading_index (
 owner_id uuid not null references auth.users(id) on delete cascade,
 job_id text not null, product text not null, created_at timestamptz not null default now(),
 primary key(owner_id,job_id)
);
create table if not exists public.undon_orders (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id),
 job_id text not null, product text not null, amount integer not null check(amount>=0),
 mode text not null check(mode in ('preview-test','kakaopay-test','live')),
 state text not null check(state in ('created','pending','approved','failed','cancelled','refunded','partially_refunded')),
 provider_tid text unique, refunded_amount integer not null default 0 check(refunded_amount>=0 and refunded_amount<=amount),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(owner_id,job_id,mode)
);
create table if not exists public.undon_price_drafts (
 product text primary key, proposed_amount integer not null check(proposed_amount>=0),
 approved boolean not null default false, discounts jsonb not null default '[]', updated_at timestamptz not null default now()
);
create table if not exists public.undon_support (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 subject text not null check(length(subject) between 1 and 120), message text not null check(length(message) between 1 and 4000),
 state text not null default 'open' check(state in ('open','resolved')), created_at timestamptz not null default now()
);
alter table public.undon_profiles enable row level security;
alter table public.undon_consents enable row level security;
alter table public.undon_saved_state enable row level security;
alter table public.undon_reading_index enable row level security;
alter table public.undon_orders enable row level security;
alter table public.undon_price_drafts enable row level security;
alter table public.undon_support enable row level security;
create policy owner_profiles on public.undon_profiles for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy owner_consents on public.undon_consents for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy owner_state on public.undon_saved_state for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy owner_readings on public.undon_reading_index for select to authenticated using(owner_id=auth.uid());
create policy owner_orders on public.undon_orders for select to authenticated using(owner_id=auth.uid());
create policy owner_support_read on public.undon_support for select to authenticated using(owner_id=auth.uid());
create policy owner_support_create on public.undon_support for insert to authenticated with check(owner_id=auth.uid() and state='open');
-- No browser writes to orders, grants, reading ownership, or price approvals.
revoke all on public.undon_orders,public.undon_reading_index,public.undon_price_drafts from anon,authenticated;
grant select on public.undon_orders,public.undon_reading_index to authenticated;
grant select,insert,update,delete on public.undon_profiles,public.undon_consents,public.undon_saved_state to authenticated;
grant select,insert on public.undon_support to authenticated;
