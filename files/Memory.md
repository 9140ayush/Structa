# Memory.md — Structa

This file is the single source of truth for **where things stand** — never for *what* to build (that's `PRD.md`) or *how* it's structured (that's `Architecture.md`). If this file seems stale or contradicts the actual repo state, flag that before trusting it.

---

## Current Status Overview

* **Current Phase**: Phase 13 — Dual-Theme UI Overhaul (Dark default + Light option)
* **Latest Milestone**: `M13.2` (Task 13.2 — Marketing Site & Pricing Redesign Complete)
* **Tags Present**: `v0.1.0` through `v1.2.0`
* **Target Release**: `v1.3.0` — Dual-Theme Architecture Intelligence Release

---

## Complete Phase Status Breakdown (Phases 0–10)

- [x] **Phase 0 — Project Setup & Environment**: App Router architecture, TypeScript, Tailwind, R3F, Clerk, MongoDB, `.env.local.example` templates.
- [x] **Phase 1 — Auth, Organizations & Repo Connection**: Clerk OAuth, webhooks (`user.created`/`user.updated`), Organization isolation, GitHub token listing, and repository connection (`POST /api/repos`).
- [x] **Phase 2 — Parsing Pipeline**: AST import extraction, JS/TS file tree parsing, CommonJS support, LOC calculation, complexity scoring, and repository health score calculation.
- [x] **Phase 3 — 3D Dependency Graph**: 3D force-directed layout engine (`lib/layout.ts`), spherical placement, cluster forces, R3F dynamic scene, camera fly-to controls, LOD thresholding (>500 nodes).
- [x] **Phase 4 — AI Intelligence Layer**: Reusable summarization service (`lib/ai/summarize.ts`), OpenAI batch processing, SSE streaming Q&A (`/api/chat`), grounded prompt engineering, `[[path:...]]` clickable citations, semantic search.
- [x] **Phase 5 — Repository Discovery & Explorer Foundations**: Repository URL resolver (`normalizeRepoUrl`), canonical key normalization (`owner/repo`), public repository validation, search API (`/api/explorer/search`), resolve API (`/api/explorer/resolve`).
- [x] **Phase 6 — Shared Repository Cache & Background Indexing**: `PublicRepositories` collection, asynchronous background worker (`lib/explorer-indexer.ts`), atomic locking & E11000 race condition handling, SHA freshness invalidation, status polling endpoint (`/api/explorer/status/[...key]`).
- [x] **Phase 7 — Explorer Dashboard & Search Experience**: Landing page (`/explorer`), popular/recent exploration grids, `IndexingProgress` visual stepper, mode switcher (`Workspace <-> Explorer`), grounded Q&A for public repos, Explorer analytics (`/api/explorer/analytics`).
- [x] **Phase 8 — Advanced Workspace Intelligence**: Sticky-note annotations (`/api/annotations`), commit snapshots (`/api/repos/[repoId]/snapshots`), 3D visual diff comparison dashboard (`/repos/[repoId]/snapshots`), Tarjan's SCC cycle detection engine, complexity heatmap, module visit logging (`ModuleVisit`), contributor activity timeline (`/repos/[repoId]/analytics`).
- [x] **Phase 9 — Billing, RBAC & Private Repository Security**: Subscription tiers (Free/Pro/Org), test-mode billing notice, member seats management, RBAC permission matrix, security audit logging (`/admin`), AES-256 token encryption specs, Explorer isolation defense.
- [x] **Phase 10 — Production Hardening, Deployment & Scalability**: Production health API (`/api/health`), Vercel deployment guide (`files/deployment.md`), MongoDB connection pooling review, zero documentation deletion, clean production bundle, cross-mode regression testing, release `v1.0.0`.
- [x] **Phase 11 — Interactive 3D Visualization Hardening**: Particle flow animations, LOD thresholding, cluster physics stabilization (`v1.1.0`).
- [x] **Phase 12 — Architecture & Story Expansion**: 13 unified views shipped (2D Architecture, Reading Path, Repo Story, Flows, Health) (`v1.2.0`).
- [/] **Phase 13 — Dual-Theme UI Overhaul (Dark default + Light option)**:
  - [x] Task 13.0: Audit, Proposal & Design Alignment (Approved)
  - [x] Task 13.1: Theme Foundation & Zero-FOUC Architecture (`structa-theme` cookie, `app/globals.css` dual tokens, blocking head script, Clerk token mapping, `ThemeProvider`, `useTheme`, `ThemeToggle`, `ThemeSegmentedControl`, `Toaster`)
  - [x] Task 13.2: Marketing Site & Pricing Redesign (superseded by Task 13.2-R)
  - [x] Task 13.2-R: Marketing Site Rebuild (`Structa 2027` landing + `/pricing` in `app/(marketing)/`, new structural dirs `components/marketing/` and `public/demo/`)
  - [x] **Rollback Note (2026-12-17)**: The Gemini unification / Markdown chat rendering / typography commits (`eae3be0`, `43321dc`) were rolled back on `2026-12-17` to restore `0c4b0c1` OpenAI-primary AI & chat behavior; the `Structa 2027` marketing landing page (`6e207f8`) and sync/404 fixes (`bd6315a`, `85d5bdb`) were preserved cleanly. Pre-rollback backups exist on `backup/landing-eae3be0` (branch), `backup-landing-eae3be0` (tag), `backup/landing-2027-6e207f8` (local branch), and `../Structa-landing-backup/`.
  - [ ] Task 13.3: App Shell, Settings, Explorer Chrome
  - [ ] Task 13.4: Repository Intelligence Views (13 Views scoped)
  - [ ] Task 13.5: QA, Documentation & Release Prep (`v1.3.0`)
- [x] **AI Repository Explanation End-to-End Engine & UI (Phase 11.5 Complete)**:
  - Fixed serverless background summarization termination on Vercel via `next/server` `after()`.
  - Implemented 5-scenario lifecycle management (Not Synced, Syncing with auto-polling, Synced & Ready, Failed with diagnostic error notice, Synced with Missing Summaries).
  - Implemented on-demand module summary generation without requiring full git tree re-sync.
  - Developed AST-grounded fallback synthesizer (`lib/ai/fallback.ts`) guaranteeing zero hallucinations and graceful degradation on AI provider failure.
  - Redesigned `/repos/[repoId]/explanation` with dual modes (Technical vs Beginner) and dual views (Architecture Overview vs Module Navigator).
  - Added Google Gemini Free Tier support (`gemini-2.5-flash` / `gemini-flash-latest`) via `GEMINI_API_KEY` for explanations and chat.
  - Added clickable file pills navigating to 3D Graph, File Explorer, and Module Explorer.
  - Added comprehensive unit test coverage (`tests/unit/explanation.test.mjs`).

- [x] **Repository Copilot & 3D Graph "Ask the Codebase" Chat Fix (OpenAI & Gemini Grounding)**:
  - Repaired `/api/chat` streaming endpoint with OpenAI priority and Gemini fallback.
  - Resolved model quota exhaustion by upgrading provider configuration to use `OPENAI_API_KEY` (`gpt-4o-mini`) primarily, with Gemini fallback.
  - Implemented 3 context modes (Repository-Wide, Module-Focused, and File-Focused) end-to-end from Copilot UI down to the MongoDB module query and AI system prompt.
  - Integrated 3D Graph selected node context into `ChatPanel` (node name, path, complexity, LOC, incoming/outgoing dependency counts, node summary) with visual banner and scoped prompt grounding.
  - Improved in-stream error handling and user retry flow (dismiss error without reloading whole window).
  - Maintained zero client secrets and full Zod input validation.

---

## Validation Results

* **TypeScript**: ✅ Success (`npx tsc --noEmit` exits with 0 errors)
* **Tests**: ✅ Success (18/18 tests pass with 0 failures)
* **ESLint**: ✅ Success (`npx eslint` on explanation route & components with 0 errors)
* **Build**: ✅ Success (`npm run build` generates production bundle cleanly)
* **Health API**: ✅ Success (`/api/health` returns status: healthy, 200 OK)
* **Security & Authorization**: ✅ Strict organization boundaries enforced; private repos blocked from Explorer; edge API protection in `middleware.ts`; zero secrets committed.
* **Deployment Guide**: ✅ `files/deployment.md` created with complete Vercel setup.

---

## Release Status

* **Production Milestone**: Milestone M10 achieved.
* **Release Tag**: `v1.0.0` ready and tagged on `main`.
