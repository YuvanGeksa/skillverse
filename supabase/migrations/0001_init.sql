-- SkillVerse MVP schema. Apply only to a dedicated SkillVerse Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'creator', 'developer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null check (type in ('skill', 'plugin')),
  name text not null,
  short_description text not null,
  description text not null,
  category text not null,
  tags text[] not null default '{}',
  version text not null default '1.0.0',
  creator_id uuid references public.profiles(id) on delete set null,
  creator_display_name text not null default 'SkillVerse Creator',
  compatibility jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published', 'suspended')),
  integration_status text not null default 'coming_soon' check (integration_status in ('active', 'demo', 'experimental', 'coming_soon')),
  instructions_md text,
  distribution_method text,
  capabilities text[] not null default '{}',
  permissions text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists catalog_items_type_status_idx on public.catalog_items(type, status);
create index if not exists catalog_items_category_idx on public.catalog_items(category);
create index if not exists catalog_items_search_idx on public.catalog_items using gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(short_description,'') || ' ' || coalesce(description,'')));

create table if not exists public.saved_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.mcp_tools (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null,
  input_schema jsonb not null default '{}'::jsonb,
  access_level text not null check (access_level in ('public', 'private')),
  enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_name text not null,
  status text not null default 'pending' check (status in ('pending', 'connected', 'revoked', 'error')),
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists connections_user_created_idx on public.connections(user_id, created_at desc);

create table if not exists public.user_capabilities (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  enabled boolean not null default false,
  permission_scope jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.ingestion_jobs (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('folder', 'zip')),
  created_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'failed')),
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid references public.catalog_items(id) on delete set null,
  status text not null default 'pending_review' check (status in ('draft', 'pending_review', 'approved', 'rejected')),
  review_note text,
  created_at timestamptz not null default now()
);

create or replace function public.current_user_role()
returns text
language sql stable security definer
set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_skillverse_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$ select coalesce(public.current_user_role() in ('admin', 'developer'), false) $$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_skillverse on auth.users;
create trigger on_auth_user_created_skillverse after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Enable RLS on every application table.
alter table public.profiles enable row level security;
alter table public.catalog_items enable row level security;
alter table public.saved_items enable row level security;
alter table public.mcp_tools enable row level security;
alter table public.connections enable row level security;
alter table public.user_capabilities enable row level security;
alter table public.ingestion_jobs enable row level security;
alter table public.submissions enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using (id = auth.uid() or public.is_skillverse_admin());
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if old.role is distinct from new.role and not public.is_skillverse_admin() then
    raise exception 'Only an administrator can change a profile role';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_skillverse_profile_role on public.profiles;
create trigger protect_skillverse_profile_role before update on public.profiles
for each row execute procedure public.prevent_role_escalation();

create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid() or public.is_skillverse_admin()) with check (id = auth.uid() or public.is_skillverse_admin());

create policy "catalog_public_read" on public.catalog_items for select to anon, authenticated using (status = 'published' or public.is_skillverse_admin());
create policy "catalog_admin_insert" on public.catalog_items for insert to authenticated with check (public.is_skillverse_admin());
create policy "catalog_admin_update" on public.catalog_items for update to authenticated using (public.is_skillverse_admin()) with check (public.is_skillverse_admin());
create policy "catalog_admin_delete" on public.catalog_items for delete to authenticated using (public.is_skillverse_admin());

create policy "saved_items_select_own" on public.saved_items for select to authenticated using (user_id = auth.uid());
create policy "saved_items_insert_own" on public.saved_items for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.catalog_items ci where ci.id = item_id and ci.status = 'published')
);
create policy "saved_items_delete_own" on public.saved_items for delete to authenticated using (user_id = auth.uid());

create policy "mcp_tools_public_read" on public.mcp_tools for select to anon, authenticated using ((access_level = 'public' and enabled = true) or public.is_skillverse_admin());
create policy "mcp_tools_admin_manage" on public.mcp_tools for all to authenticated using (public.is_skillverse_admin()) with check (public.is_skillverse_admin());

create policy "connections_select_own" on public.connections for select to authenticated using (user_id = auth.uid());
create policy "connections_insert_own" on public.connections for insert to authenticated with check (user_id = auth.uid());
create policy "connections_update_own" on public.connections for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "connections_delete_own" on public.connections for delete to authenticated using (user_id = auth.uid());

create policy "user_capabilities_select_own" on public.user_capabilities for select to authenticated using (user_id = auth.uid());
create policy "user_capabilities_insert_own" on public.user_capabilities for insert to authenticated with check (user_id = auth.uid());
create policy "user_capabilities_update_own" on public.user_capabilities for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "user_capabilities_delete_own" on public.user_capabilities for delete to authenticated using (user_id = auth.uid());

create policy "ingestion_jobs_admin_all" on public.ingestion_jobs for all to authenticated using (public.is_skillverse_admin()) with check (public.is_skillverse_admin());
create policy "submissions_select_owner_or_admin" on public.submissions for select to authenticated using (creator_id = auth.uid() or public.is_skillverse_admin());
create policy "submissions_insert_owner" on public.submissions for insert to authenticated with check (creator_id = auth.uid() and status in ('draft', 'pending_review'));
create policy "submissions_admin_update" on public.submissions for update to authenticated using (public.is_skillverse_admin()) with check (public.is_skillverse_admin());

insert into public.mcp_tools (name, description, access_level, enabled) values
  ('search_skills', 'Search published AI Skills in the public catalog.', 'public', true),
  ('search_plugins', 'Search published AI Plugins in the public catalog.', 'public', true),
  ('get_item_details', 'Read a published catalog item.', 'public', true),
  ('list_categories', 'List public catalog categories.', 'public', true),
  ('get_saved_items', 'Read the authenticated user\'s saved items.', 'private', false),
  ('get_enabled_capabilities', 'Read the authenticated user\'s approved capabilities.', 'private', false)
on conflict (name) do nothing;


-- Curated starter catalog. These records are explicitly demo/catalog examples,
-- not verified integrations. IDs match src/lib/catalog/seed.ts for local fallback.
insert into public.catalog_items
  (id, slug, type, name, short_description, description, category, tags, version, creator_display_name, compatibility, status, integration_status, instructions_md, distribution_method, capabilities, permissions, updated_at)
values
  ('10000000-0000-4000-8000-000000000001', 'product-spec-writer', 'skill', 'Product Spec Writer', 'Turn rough product ideas into clear, structured requirements.', 'A practical writing skill for shaping product ideas into a clear brief, scope, user stories, and acceptance criteria. It helps teams make assumptions visible before implementation begins.', 'Productivity', array['PRD','product','planning'], '1.0.0', 'SkillVerse Team', '[{"client":"MCP-compatible clients","status":"experimental","notes":"Compatibility has not yet been tested against a named client/version."}]'::jsonb, 'published', 'demo', 'Start with the product goal, intended users, constraints, and success criteria. Ask for missing critical facts instead of inventing them. Separate MVP scope from later ideas.', 'Copy instructions', array['Draft product briefs','Write user stories','Define acceptance criteria'], '{}', '2026-12-30T00:00:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'frontend-mentor', 'skill', 'Frontend Mentor', 'Review UI structure, accessibility, and responsive behavior.', 'A guided frontend review skill that checks page hierarchy, semantic markup, interaction states, keyboard access, and mobile behavior before visual polish.', 'Development', array['frontend','accessibility','responsive'], '1.0.0', 'SkillVerse Team', '[{"client":"MCP-compatible clients","status":"experimental","notes":"Compatibility has not yet been tested against a named client/version."}]'::jsonb, 'published', 'demo', 'Review the user journey first. Then inspect semantic structure, keyboard interaction, responsive layouts, loading/empty/error states, and only then visual details.', 'Copy instructions', array['UI review','Accessibility checklist','Responsive QA'], '{}', '2026-12-30T00:00:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'research-scout', 'skill', 'Research Scout', 'Organize research questions, evidence, and open uncertainties.', 'A research planning skill that separates verified information from interpretation, records sources, and surfaces unanswered questions without overstating confidence.', 'Research', array['research','sources','analysis'], '1.0.0', 'SkillVerse Team', '[{"client":"MCP-compatible clients","status":"experimental","notes":"Compatibility has not yet been tested against a named client/version."}]'::jsonb, 'published', 'demo', 'Define the research question, prioritize primary sources, record publication dates, distinguish event dates from report dates, and clearly label uncertainty.', 'Copy instructions', array['Research plans','Evidence tables','Source quality review'], '{}', '2026-12-30T00:00:00Z'),
  ('20000000-0000-4000-8000-000000000001', 'github-toolkit', 'plugin', 'GitHub Toolkit', 'Repository, issue, and pull-request workflows in one place.', 'A catalog entry for a GitHub integration. The SkillVerse hosted connector is not activated in this starter; repository permissions and supported actions must be reviewed before connection.', 'Developer Tools', array['github','repositories','automation'], '0.1.0', 'SkillVerse Team', '[{"client":"MCP-compatible clients","status":"experimental","notes":"Compatibility has not yet been tested against a named client/version."}]'::jsonb, 'published', 'coming_soon', null, null, array['Inspect repositories','Review pull requests','Track issues'], array['Repository read access','Write access only when explicitly enabled'], '2026-12-30T00:00:00Z'),
  ('20000000-0000-4000-8000-000000000002', 'notion-workspace', 'plugin', 'Notion Workspace', 'A future connector for notes, pages, and knowledge bases.', 'A catalog entry for a planned Notion integration. No external Notion API calls are available in this starter.', 'Productivity', array['notion','notes','knowledge'], '0.1.0', 'SkillVerse Team', '[{"client":"MCP-compatible clients","status":"experimental","notes":"Not yet verified."}]'::jsonb, 'published', 'coming_soon', null, null, array['Search pages','Read selected pages','Create content after approval'], array['Workspace access will be requested during setup'], '2026-12-30T00:00:00Z')
on conflict (id) do nothing;
