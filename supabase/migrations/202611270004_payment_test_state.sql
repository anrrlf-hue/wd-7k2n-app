-- Preview sandbox reconciliation only. Existing ownership/RLS is unchanged.
alter table public.undon_orders add column if not exists provider_busy boolean not null default false;
alter table public.undon_orders add column if not exists redirect_url text;
alter table public.undon_orders add column if not exists last_error text;
