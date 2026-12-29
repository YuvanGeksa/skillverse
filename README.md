# SkillVerse

SkillVerse is a responsive catalog and marketplace for AI Skills and Plugins, with a central MCP Connect Center. This repository is the **starter implementation for the P0 MVP** described in `SkillVerse PRD v1.1`.

## Current scope

- Home page with product introduction, featured catalog items, and reduced-motion-aware decorative labels.
- Public Skills and Plugins catalogs with search and category filters.
- Item detail pages with version, creator, compatibility, permissions, integration status, and save action.
- Supabase Auth scaffolding (email/password) and protected dashboard routes.
- Saved items API backed by Supabase and protected by user identity + RLS.
- MCP endpoint at `/api/mcp` using the official MCP TypeScript SDK v2. It currently exposes public catalog tools only.
- SQL migration for the PRD data model with RLS and ownership policies.
- Local catalog manifests and a folder-based manifest scanner.

**Honesty note:** demo catalog entries are seed content, not verified third-party integrations. MCP clients are not marked verified until an end-to-end client/version test is performed. Private MCP tools and token authorization are intentionally not enabled in this starter; they must be wired to a tested authorization flow before exposing saved items or user capabilities through MCP.

## Stack

- Next.js 16 App Router + TypeScript
- Tailwind CSS 4 + Lucide
- Supabase Postgres + Auth (`@supabase/ssr`)
- Official MCP TypeScript SDK v2 (`@modelcontextprotocol/server`)
- Vercel-ready single repository

## Run locally

1. Install Node.js 20.9+ (Node.js 22 LTS recommended).
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env.local`.
4. For a UI-only preview, leave Supabase values empty. The curated local catalog will be used.
5. For real auth/data, create a **dedicated Supabase project for SkillVerse**, apply `supabase/migrations/0001_init.sql`, then set the project URL and publishable key in `.env.local`.
6. Start: `npm run dev`.

Open `http://localhost:3000`.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | For auth/database | Dedicated SkillVerse Supabase URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | For auth/database | Publishable key; safe for browser use when RLS is enabled |
| `NEXT_PUBLIC_APP_URL` | Optional | Public base URL shown in MCP Connect Center |

Never put a Supabase secret/service-role key in this app's browser environment or commit it to Git.

## Project structure

```text
src/
  app/                    App Router pages and Route Handlers
    api/catalog/           Public catalog API
    api/saved-items/       Authenticated saved-items API
    api/mcp/                MCP Streamable HTTP endpoint
    skills/                 Skills marketplace + detail
    plugins/                Plugins marketplace + detail
    dashboard/              Protected user dashboard
    connect/                MCP Connect Center
  components/               Shared UI components
  lib/
    catalog/                Catalog types, seed data, repository
    mcp/                    MCP server and public tools
    supabase/               Browser and server Supabase clients
  proxy.ts                  Supabase session refresh for Next.js 16
catalog/                    Folder-based item manifests and content
supabase/migrations/         Database schema, indexes, RLS policies
scripts/                     Developer utilities
```

## Routes

| Route | Purpose |
|---|---|
| `/` | Home |
| `/skills` and `/skills/[slug]` | Skills marketplace and detail |
| `/plugins` and `/plugins/[slug]` | Plugins marketplace and detail |
| `/login`, `/signup` | Authentication |
| `/dashboard` | Account overview |
| `/dashboard/saved` | Saved items |
| `/dashboard/connections` | Connection overview |
| `/connect` | MCP Connect Center |
| `/api/catalog` | Public catalog search/filter |
| `/api/saved-items` | User-owned saved items |
| `/api/mcp` | MCP public catalog tools |

## Catalog manifest format

Every folder under `catalog/skills` or `catalog/plugins` includes a `manifest.json`. The scanner checks the P0 required fields: `name`, `slug`, `type`, `version`, `description`, `category`, and `compatibility`.

Run `npm run catalog:scan` to validate local manifests. The scanner does not execute imported code.

## Security notes before production

- Apply the migration and review Supabase Security Advisor findings.
- Confirm RLS on every exposed table.
- Add an authorization flow for private MCP tools before registering them.
- Add rate limiting and request-size limits to catalog ingestion.
- ZIP import and user submissions must validate archive paths, expansion size, file count, and manifest fields; never execute uploaded files.
- Add a real admin/developer role assignment process before enabling import routes.
- Add tested client/version entries only after real end-to-end tests.

## MVP implementation status

- [x] Single Next.js app and route structure
- [x] Basic mobile-first UI shell and marketplace screens
- [x] Demo seed catalog and centralized data access
- [x] Supabase SSR client + SQL/RLS migration
- [x] Saved-items API scaffold
- [x] Public MCP catalog tools using the official SDK v2
- [x] Folder manifest scanner
- [ ] Supabase project provisioned specifically for SkillVerse
- [ ] Auth tested with live Supabase credentials
- [ ] Private MCP bearer-token/OAuth authorization
- [ ] ZIP batch importer and admin moderation workflow
- [ ] End-to-end MCP client test and verified compatibility record
- [ ] Production deployment and QA
