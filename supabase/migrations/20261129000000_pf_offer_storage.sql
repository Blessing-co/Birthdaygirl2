-- PromoFinder storage. Server-only: RLS is on with no policies, and public roles have no grants.
create table public.pf_snapshots (
  subcategory text primary key check (char_length(subcategory) between 1 and 60),
  offers jsonb not null default '[]'::jsonb check (jsonb_typeof(offers) = 'array'),
  sources jsonb not null default '[]'::jsonb check (jsonb_typeof(sources) = 'array'),
  checked_at timestamptz,
  locked_until timestamptz not null default 'epoch'
);

create table public.pf_store_settings (
  name text primary key check (char_length(name) between 1 and 60),
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.pf_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.pf_snapshots enable row level security;
alter table public.pf_store_settings enable row level security;
alter table public.pf_admins enable row level security;
revoke all on public.pf_snapshots, public.pf_store_settings, public.pf_admins from anon, authenticated;
grant all on public.pf_snapshots, public.pf_store_settings, public.pf_admins to service_role;

-- Only one refresh of a category at a time, so visitors cannot make the site hammer stores.
create function public.pf_claim_refresh(p_subcategory text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare claimed integer;
begin
  insert into public.pf_snapshots (subcategory) values (p_subcategory) on conflict do nothing;
  update public.pf_snapshots set locked_until = now() + interval '5 minutes'
   where subcategory = p_subcategory and locked_until < now();
  get diagnostics claimed = row_count;
  return claimed = 1;
end $$;
revoke execute on function public.pf_claim_refresh(text) from public, anon, authenticated;
grant execute on function public.pf_claim_refresh(text) to service_role;
