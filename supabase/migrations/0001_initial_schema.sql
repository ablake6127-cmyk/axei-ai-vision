-- Axei AI Vision: tenant-safe core data model
create extension if not exists "pgcrypto";

create type public.member_role as enum ('owner', 'admin', 'analyst', 'viewer');
create type public.business_status as enum ('active', 'paused', 'archived');
create type public.prompt_status as enum ('draft', 'active', 'paused', 'archived');
create type public.response_status as enum ('queued', 'running', 'completed', 'failed');
create type public.mention_sentiment as enum ('positive', 'neutral', 'negative', 'mixed', 'not_mentioned');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  website_url text,
  city text,
  region text,
  country_code text check (char_length(country_code) = 2),
  category text,
  status public.business_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index businesses_organization_id_idx on public.businesses(organization_id);

create table public.competitors (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  website_url text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, name)
);

create table public.prompts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  text text not null check (char_length(text) between 3 and 2000),
  locale text not null default 'en-US',
  intent text,
  tags text[] not null default '{}',
  status public.prompt_status not null default 'draft',
  cadence_hours integer not null default 168 check (cadence_hours between 1 and 8760),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index prompts_business_id_status_idx on public.prompts(business_id, status);

-- One immutable record per provider execution. `raw_response` preserves auditability.
create table public.ai_responses (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  provider text not null,
  model text not null,
  status public.response_status not null default 'queued',
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  raw_response jsonb,
  normalized_response text,
  error_message text,
  input_tokens integer,
  output_tokens integer,
  latency_ms integer,
  created_at timestamptz not null default now(),
  check ((status = 'completed') = (completed_at is not null))
);
create index ai_responses_prompt_requested_idx on public.ai_responses(prompt_id, requested_at desc);

-- Each result is evaluated once for the monitored business and each enabled competitor.
create table public.response_entities (
  id uuid primary key default gen_random_uuid(),
  response_id uuid not null references public.ai_responses(id) on delete cascade,
  entity_type text not null check (entity_type in ('business', 'competitor')),
  business_id uuid references public.businesses(id) on delete cascade,
  competitor_id uuid references public.competitors(id) on delete cascade,
  mention_count integer not null default 0 check (mention_count >= 0),
  first_position integer check (first_position > 0),
  sentiment public.mention_sentiment not null default 'not_mentioned',
  context_snippets jsonb not null default '[]',
  created_at timestamptz not null default now(),
  check ((business_id is not null)::integer + (competitor_id is not null)::integer = 1),
  unique (response_id, business_id),
  unique (response_id, competitor_id)
);

create table public.response_citations (
  id uuid primary key default gen_random_uuid(),
  response_id uuid not null references public.ai_responses(id) on delete cascade,
  url text not null,
  domain text not null,
  title text,
  position integer check (position > 0),
  cites_monitored_business boolean not null default false,
  created_at timestamptz not null default now(),
  unique (response_id, url)
);
create index response_citations_response_id_idx on public.response_citations(response_id);

-- Daily derived score: allows changing scoring code without altering source responses.
create table public.visibility_snapshots (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  snapshot_date date not null,
  model text not null,
  visibility_score numeric(5,2) not null check (visibility_score between 0 and 100),
  mention_rate numeric(5,2) not null default 0 check (mention_rate between 0 and 100),
  citation_rate numeric(5,2) not null default 0 check (citation_rate between 0 and 100),
  sentiment_score numeric(5,2) not null default 0 check (sentiment_score between -100 and 100),
  avg_position numeric(5,2),
  prompts_evaluated integer not null default 0,
  score_version text not null default 'v1',
  created_at timestamptz not null default now(),
  unique (business_id, snapshot_date, model, score_version)
);
create index visibility_snapshots_business_date_idx on public.visibility_snapshots(business_id, snapshot_date desc);

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  type text not null,
  priority smallint not null check (priority between 1 and 3),
  title text not null,
  description text not null,
  metadata jsonb not null default '{}',
  dismissed_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.is_org_member(target_organization_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.organization_members
    where organization_id = target_organization_id and user_id = auth.uid()
  );
$$;

create or replace function public.organization_id_for_business(target_business_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.businesses where id = target_business_id;
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.businesses enable row level security;
alter table public.competitors enable row level security;
alter table public.prompts enable row level security;
alter table public.ai_responses enable row level security;
alter table public.response_entities enable row level security;
alter table public.response_citations enable row level security;
alter table public.visibility_snapshots enable row level security;
alter table public.recommendations enable row level security;

create policy "profiles own record" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "members read organizations" on public.organizations for select using (public.is_org_member(id));
create policy "members read memberships" on public.organization_members for select using (public.is_org_member(organization_id));
create policy "members access businesses" on public.businesses for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create policy "members access competitors" on public.competitors for all using (public.is_org_member(public.organization_id_for_business(business_id))) with check (public.is_org_member(public.organization_id_for_business(business_id)));
create policy "members access prompts" on public.prompts for all using (public.is_org_member(public.organization_id_for_business(business_id))) with check (public.is_org_member(public.organization_id_for_business(business_id)));
create policy "members read responses" on public.ai_responses for select using (public.is_org_member(public.organization_id_for_business((select business_id from public.prompts where id = prompt_id))));
create policy "members read response entities" on public.response_entities for select using (public.is_org_member(public.organization_id_for_business(coalesce(business_id, (select p.business_id from public.ai_responses r join public.prompts p on p.id = r.prompt_id where r.id = response_id))));
create policy "members read citations" on public.response_citations for select using (public.is_org_member(public.organization_id_for_business((select p.business_id from public.ai_responses r join public.prompts p on p.id = r.prompt_id where r.id = response_id))));
create policy "members read snapshots" on public.visibility_snapshots for select using (public.is_org_member(public.organization_id_for_business(business_id)));
create policy "members access recommendations" on public.recommendations for all using (public.is_org_member(public.organization_id_for_business(business_id))) with check (public.is_org_member(public.organization_id_for_business(business_id)));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
