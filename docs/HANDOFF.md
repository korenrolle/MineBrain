# Handoff Document

> Last updated: 2026-04-10 — V1.1 security + charts + profitability recommendation loop wired

## Current Project State

**Milestone**: V1 MVP Foundation — Complete, audited, and QA-verified

The MineBrain project is a fully structured monorepo. All code type-checks. The Next.js app builds cleanly. Four critical bugs found during audit have been fixed. The system requires PostgreSQL to run.

## What Has Been Completed

### Infrastructure
- [x] Monorepo (npm workspaces + Turborepo)
- [x] TypeScript strict mode across all packages
- [x] Shared packages: `@minebrain/database` (Prisma) and `@minebrain/shared` (types + constants)
- [x] Next.js 15 build verified clean (20 routes, 0 errors)
- [x] Brain service type-checks clean

### Database (`packages/database`)
- [x] Prisma schema: 10 tables (users, workers, worker_metrics, profitability_snapshots, rules, rule_evaluations, actions, alerts, audit_logs, integrations)
- [x] Indexes on all foreign key + timestamp columns
- [x] Seed data: 1 admin user, 5 workers, 5 rules, 3 alerts, 3 audit entries, 4 profitability snapshots
- [x] Valid bcrypt hash in seed (password: "admin123")

### Backend Brain Service (`apps/brain`)
- [x] `WorkerMonitor` — polls `MiningAdapter`, updates worker records, writes `WorkerMetric` snapshots, logs status changes
- [x] `RuleEngine` — evaluates WORKER_OFFLINE (lastSeenAt threshold), TEMP_HIGH (temp threshold), HASHRATE_LOW (absolute threshold). Creates alerts, auto-resolves when cleared.
- [x] `ProfitabilityEngine` — fetches from `ProfitabilityAdapter`, stores snapshots. `evaluateSwitching()` method exists but is not called on interval.
- [x] `AlertManager` — creates alerts with dedup (won't duplicate same worker+source active alert), resolves by ID or source
- [x] `ActionExecutor` — records actions as SIMULATED, logs to audit
- [x] `AuditLogger` — writes to audit_logs, catches own errors to prevent crashing
- [x] `MockMiningAdapter` — simulates 4 workers (2 healthy, 1 offline, 1 overheating)
- [x] `MockProfitabilityAdapter` — simulates 6 coins with random market noise
- [x] Clean adapter interfaces (`MiningAdapter`, `ProfitabilityAdapter`) for live swaps

### Frontend Dashboard (`apps/web`)
- [x] JWT auth (bcrypt + jose): login, session check on every dashboard page, logout
- [x] Login page with error display on failed auth
- [x] Dark theme dashboard layout with sidebar navigation (6 nav items)
- [x] Dashboard overview: 4 stat cards, worker table, active alerts, recent audit activity
- [x] Workers list: full table with status/coin/hashrate/temp/power/uptime/lastSeen/alertCount
- [x] Worker detail: info tiles, metrics table, alerts list, actions list
- [x] Alerts page: list with acknowledge/resolve buttons (fetch + router.refresh)
- [x] Rules page: list with enable/disable toggle (fetch + router.refresh)
- [x] Audit log page: full table with filtering support
- [x] Settings page: integration list (empty), system info, notification placeholder

### API Routes (10 routes)
- [x] `GET /api/workers` — list all
- [x] `GET /api/workers/:id` — detail with 404
- [x] `GET /api/workers/:id/metrics` — metric history
- [x] `GET+POST /api/workers/:id/actions` — list and create simulated actions
- [x] `POST /api/alerts/:id/acknowledge` — with try-catch
- [x] `POST /api/alerts/:id/resolve` — with try-catch
- [x] `POST /api/rules/:id/toggle` — with try-catch
- [x] `GET /api/dashboard/stats` — aggregated dashboard data
- [x] `GET /api/audit` — with entityType filter and limit
- [x] `POST /api/auth/logout` — clears cookie

## What Is Truly Working vs Mocked

| Component | Real / Mock | Detail |
|-----------|-------------|--------|
| Auth login | **Real** | Bcrypt compare against DB, JWT issued |
| Auth session | **Real** | JWT verified on every dashboard page load |
| Auth logout | **Real** | Cookie cleared, client redirects |
| Dashboard pages | **Real** | Server Components query Prisma directly |
| API mutations | **Real** | Write to DB, return responses |
| Worker monitoring | **Mock data, real pipeline** | MockMiningAdapter → WorkerMonitor → DB update + metric snapshot |
| Rule evaluation | **Real logic, mock input** | Rules evaluate against actual DB state. Mock adapter creates the state. |
| Alert creation | **Real** | Writes to DB with dedup. Resolved when condition clears. |
| Action execution | **Simulated** | Recorded as SIMULATED in DB. No real commands sent to rigs. |
| Profitability | **Mock data, real pipeline** | MockProfitabilityAdapter → snapshots stored in DB |
| Notifications | **Not built** | No code. Placeholder in settings page. |
| Integrations | **Not built** | Schema exists. No create/edit UI. |

## Bugs Found and Fixed (This Session)

1. **Seed password hash was invalid** — Was a 57-char placeholder. Replaced with real bcrypt hash of "admin123". Login now works.
2. **Sidebar logout broken** — Used `<form action="/api/auth/logout">` in a client component, which doesn't work in Next.js 15. Replaced with `fetch()` + `router.push("/login")`.
3. **Logout API route used `redirect()`** — Would fail when called via `fetch()`. Changed to return `NextResponse.json({ success: true })`.
4. **Login error not displayed** — Page passed `?error=invalid` but never rendered it. Added error banner component.
5. **API routes for alert/rule mutations had no error handling** — `prisma.update()` on nonexistent ID would crash. Added try-catch with 404 responses.

## QA Verification (Post-Fix)

Each fix was verified by tracing the exact code path, not just building:

| Area | Verification | Result |
|------|-------------|--------|
| Login (correct creds) | Traced: form submit → server action → `authenticate()` → `bcrypt.compare("admin123", hash)` → **true** (verified in Node REPL) → JWT signed → cookie set → redirect to `/dashboard` | **PASS** |
| Login (wrong creds) | Traced: `bcrypt.compare("wrongpassword", hash)` → **false** (verified in Node REPL) → `{ success: false }` → redirect to `?error=invalid` | **PASS** |
| Login error display | Traced: page accepts `searchParams: Promise<{ error?: string }>` → `await searchParams` → `{error && (<div>...)}` renders red banner | **PASS** |
| Session gate | Traced: `dashboard/layout.tsx` calls `getSession()` → reads `minebrain-session` cookie → `jwtVerify()` → returns `SessionUser` or null → null triggers `redirect("/login")` | **PASS** |
| Logout | Traced: sidebar `onClick` → `fetch("/api/auth/logout", { method: "POST" })` → route calls `cookies().delete("minebrain-session")` → returns JSON → client `router.push("/login")`. Verified `cookies().delete()` is valid in Route Handlers (checked Next.js type definitions). | **PASS** |
| Alert acknowledge (valid ID) | Traced: `prisma.alert.update({ where: { id } })` succeeds → audit log created → 200 response | **PASS** |
| Alert acknowledge (invalid ID) | Traced: `prisma.alert.update()` throws Prisma P2025 → caught by `try/catch` → returns `{ error: "Alert not found" }` with 404 | **PASS** |
| Alert resolve (same pattern) | Same try-catch structure as acknowledge | **PASS** |
| Rule toggle (valid ID) | `prisma.rule.update()` succeeds → audit log → 200 | **PASS** |
| Rule toggle (invalid ID) | Prisma P2025 → catch → 404 | **PASS** |
| Worker actions POST (invalid ID) | `prisma.worker.findUnique()` → null → explicit 404 check (was already correct) | **PASS** |
| GET routes with invalid IDs | `findMany({ where: { workerId: "nonexistent" } })` returns `[]` — no crash, no error | **PASS** |


## V1.1 Updates (Implemented)

### 1) API auth protection for route handlers
- Added `apps/web/src/middleware.ts` with a reusable guard pattern for API routes.
- Middleware enforces auth on **all `/api/*` routes except `/api/auth/*`**.
- Unauthorized API access now returns strict JSON: `401 { error: "Unauthorized", details: "Authentication required for this API route" }`.
- Session validation is centralized via shared token helpers in `apps/web/src/lib/session-token.ts` to avoid route-by-route duplication.

**Auth-exempt API routes (still public):**
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/session`

**Protected API routes (require valid `minebrain-session` cookie):**
- `/api/workers`
- `/api/workers/:id`
- `/api/workers/:id/metrics`
- `/api/workers/:id/actions`
- `/api/alerts/:id/acknowledge`
- `/api/alerts/:id/resolve`
- `/api/rules/:id/toggle`
- `/api/dashboard/stats`
- `/api/audit`

### 2) Worker detail metric charts
- Added operator-focused trend charts to worker detail page via `apps/web/src/components/worker-metric-charts.tsx`.
- Charts included:
  - Hashrate over time
  - Temperature over time
- Existing Recent Metrics table remains in place (charts complement table).
- Data source is existing `worker_metrics` snapshots from Prisma.
- Time range shown in UI: **last 20 snapshots** (oldest → newest) with explicit start/end timestamps.
- Sparse/empty handling:
  - 0 points: clear empty-state card
  - <2 points per chart: per-chart fallback message instead of broken lines
- Snapshot order correctness:
  - DB still fetches `recordedAt desc`
  - Chart input is explicitly sorted ascending before rendering

### 3) Profitability recommendation loop wiring
- `evaluateSwitching()` is now called from the recurring profitability cycle in `apps/brain/src/index.ts` via `processRecommendations()`.
- The profitability cycle now does:
  1. fetch latest profitability snapshots
  2. evaluate switching recommendations
  3. persist recommendation visibility signals (alerts + audit)

- Threshold logic:
  - Uses `DEFAULT_THRESHOLDS.minProfitImprovementPercent` (15%) unless overridden in method call.
  - Recommendations below threshold are ignored.

- Duplicate suppression:
  - Source key is worker-specific (`profitability:worker:<workerId>`).
  - Recommendation signature (`workerId:currentCoin:recommendedCoin:improvementPercent`) is stored in alert metadata.
  - If an active alert has the same signature, the cycle skips writes (no alert spam).
  - If recommendation changes, same alert is updated in place.
  - If worker no longer qualifies, active profitability alert is resolved.

- Visibility flow (brain → DB → UI):
  - Brain writes recommendation alerts (`alerts` table, source prefixed `profitability:worker:`).
  - Brain writes audit entries (`audit_logs`, action `profitability_switch_recommended`) with reasoning and threshold.
  - Existing dashboard + alerts + audit pages surface these DB writes without additional API changes.

## Known Limitations (Not Bugs)

1. **No pagination** — Lists fetch all records (capped with `take` at 50-200). Fine for MVP scale.
2. **No real-time updates** — Dashboard refreshes on navigation only. No WebSocket/SSE.
3. **REJECTED_SHARES_HIGH rule** — Returns `false` always. Needs metric aggregation over time window.
4. **PROFITABILITY_SWITCH rule entity linkage** — Recommendations are logged via alerts/audit, but not yet attached to `rule_evaluations` for a specific `Rule` row.
5. **Percent-based hashrate rule** — Needs per-worker baseline hashrate. Only absolute threshold works.
6. **API auth scope** — Middleware secures all `/api/*` except `/api/auth/*`; page protection remains in layout-level session checks.
7. **GET routes have no try-catch** — DB connection failures would return raw 500. Acceptable for MVP.
8. **Settings page** — No create/edit forms. Display only.

## Blockers

**None for local development.** The only external requirement is a running PostgreSQL instance.

## How to Resume Work

```bash
cd MineBrain
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run web:dev    # terminal 1
npm run brain:dev  # terminal 2
```

Login: `admin@minebrain.local` / `admin123`

### Key files for changes

| Task | File(s) |
|------|---------|
| Add live mining adapter | Implement `MiningAdapter` from `apps/brain/src/adapters/types.ts`, register in `apps/brain/src/index.ts` |
| Add new rule type | Add case in `apps/brain/src/engines/rule-engine.ts`, add enum value in `packages/database/prisma/schema.prisma` |
| Add new dashboard page | Create under `apps/web/src/app/dashboard/<name>/page.tsx` |
| Add new API route | Create under `apps/web/src/app/api/<path>/route.ts` |
| Modify DB schema | Edit `packages/database/prisma/schema.prisma`, run `npm run db:generate && npm run db:push` |
| Add notification channel | Create in `apps/brain/src/notifications/`, wire to AlertManager |

## Next Highest-Priority Milestone

**V1.1: Make the brain service loop produce visible, verifiable state in the dashboard.**

Exact tasks:

1. Add API route auth middleware (check JWT on all `/api/*` except `/api/auth/*`)
2. Add profitability switch evaluation to the brain interval loop (call `evaluateSwitching()`, create alerts for recommendations)
3. Add metric charts to worker detail page (install lightweight chart library, plot hashrate + temp over time)
4. Implement REJECTED_SHARES_HIGH rule (aggregate recent metrics, calculate reject rate)
5. Add per-worker expected hashrate field to schema for percent-based alerting
6. Add basic pagination to workers list and audit log

## Exact Next Tasks for Another AI

1. Read this file and `docs/ARCHITECTURE.md`
2. Run setup commands above, verify login works
3. Start with task #1 (API auth middleware) — it's the smallest change with biggest security impact
4. Then task #3 (metric charts) — most visible improvement to prove the system works end-to-end
5. Read `apps/brain/src/adapters/types.ts` for adapter contracts before attempting live integrations
