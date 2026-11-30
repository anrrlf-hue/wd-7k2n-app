create table if not exists public.undon_usage (
 job_id text primary key, product text not null, model text not null,
 input_tokens bigint, output_tokens bigint, cached_tokens bigint, reasoning_tokens bigint,
 calls integer, retries integer, elapsed_ms bigint, cost_usd numeric,
 state text not null, created_at timestamptz not null default now()
);
alter table public.undon_usage enable row level security;
revoke all on public.undon_usage from anon,authenticated;
create table if not exists public.undon_events (
 id uuid primary key default gen_random_uuid(),
 event text not null check(event in ('visit','product','preview_start','preview_ready','offer','checkout','test_unlock','signup')),
 product text, channel text not null check(channel in ('direct','search','sns','ad','other')),
 test_only boolean not null default true check(test_only), created_at timestamptz not null default now()
);
alter table public.undon_events enable row level security;
revoke all on public.undon_events from anon,authenticated;
