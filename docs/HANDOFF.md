# Handoff Document

> Last updated: 2026-04-10 — Initial foundation build

## Current Project State

**Milestone**: V1 MVP Foundation — Complete

The MineBrain project has been bootstrapped as a fully structured monorepo with all core domains implemented. The system runs in simulation mode with mock adapters.

## What Has Been Completed

### Infrastructure
- [x] Monorepo setup (npm workspaces + Turborepo)
- [x] TypeScript strict mode across all packages
- [x] Shared packages (database, shared types)

### Database
- [x] Full Prisma schema with 10 tables
- [x] Seed data with 5 sample workers, 5 rules, sample alerts, audit entries
- [x] Profitability seed data for 4 coins

### Backend Brain Service (`apps/brain`)
- [x] Service entrypoint with graceful shutdown
- [x] WorkerMonitor — polls adapter, syncs state, records metrics
- [x] RuleEngine — evaluates WORKER_OFFLINE, TEMP_HIGH, HASHRATE_LOW rules
- [x] ProfitabilityEngine — fetches and stores snapshots, switch recommendation logic
- [x] AlertManager — create, resolve, deduplicate alerts
- [x] ActionExecutor — simulated action execution
- [x] AuditLogger — universal audit trail
- [x] MockMiningAdapter — simulates 4 workers with varying states
- [x] MockProfitabilityAdapter — simulates 6 coin profitability datasets
- [x] Clean adapter interfaces ready for live implementations

### Frontend Dashboard (`apps/web`)
- [x] Next.js 15 App Router setup
- [x] JWT auth with login/logout
- [x] Dark theme dashboard layout with sidebar navigation
- [x] Dashboard overview with stat cards, worker table, alerts, audit activity
- [x] Workers list page with full metrics
- [x] Worker detail page with metrics history, alerts, and actions
- [x] Alerts page with acknowledge/resolve actions
- [x] Rules page with enable/disable toggles
- [x] Audit log page
- [x] Settings/integrations placeholder page

### API Routes
- [x] GET /api/workers — list all workers
- [x] GET /api/workers/:id — worker detail
- [x] GET /api/workers/:id/metrics — worker metrics
- [x] GET/POST /api/workers/:id/actions — list and create actions
- [x] POST /api/alerts/:id/acknowledge — acknowledge alert
- [x] POST /api/alerts/:id/resolve — resolve alert
- [x] POST /api/rules/:id/toggle — enable/disable rule
- [x] GET /api/dashboard/stats — dashboard summary
- [x] GET /api/audit — audit log with filtering

### Documentation
- [x] README.md
- [x] docs/ARCHITECTURE.md
- [x] docs/HANDOFF.md (this file)
- [x] docs/ROADMAP.md
- [x] docs/DECISIONS.md

## What Is Mocked vs Real

| Component | Status | Notes |
|-----------|--------|-------|
| Worker data | **Mock** | MockMiningAdapter returns simulated data |
| Profitability data | **Mock** | MockProfitabilityAdapter returns simulated prices |
| Rule evaluation | **Real** | Evaluates against actual DB state |
| Alert creation | **Real** | Creates real DB records with dedup |
| Action execution | **Simulated** | Records action but doesn't send real commands |
| Authentication | **Real** | JWT auth against DB user, but uses simple password |
| Notifications | **Not built** | Architecture placeholder only |

## Known Limitations

1. **No real mining platform integration** — Mock adapters only
2. **REJECTED_SHARES_HIGH rule** — Needs metric history aggregation (returns false)
3. **PROFITABILITY_SWITCH rule** — Deferred to ProfitabilityEngine (not auto-triggering)
4. **Percent-based hashrate rule** — Needs per-worker baseline hashrate (V2)
5. **No pagination** — Lists fetch all records (fine for MVP scale)
6. **No WebSocket/SSE** — Dashboard refreshes via page navigation
7. **Seed password hash** — Uses a placeholder hash, needs regeneration for real use
8. **No rate limiting** — API routes have no rate limiting

## How to Resume Work

### Setup
```bash
cd MineBrain
npm install
# Ensure PostgreSQL is running and DATABASE_URL is set in .env
npm run db:generate
npm run db:push
npm run db:seed
```

### Development
```bash
npm run web:dev    # Dashboard at localhost:3000
npm run brain:dev  # Brain service in separate terminal
```

### Key Files for Continuation
- **Add a new adapter**: Implement interface in `apps/brain/src/adapters/types.ts`, add class in `apps/brain/src/adapters/`
- **Add a new rule type**: Add case in `apps/brain/src/engines/rule-engine.ts`
- **Add a new page**: Create under `apps/web/src/app/dashboard/`
- **Modify schema**: Edit `packages/database/prisma/schema.prisma`, run `npm run db:generate`

## Pending Priorities (Next Tasks)

1. **Generate proper password hash** for seed user
2. **Wire up real HiveOS adapter** (first live integration target)
3. **Add WebSocket/SSE** for real-time dashboard updates
4. **Implement REJECTED_SHARES_HIGH** rule with metric aggregation
5. **Add worker baseline hashrates** for percent-based alerts
6. **Build notification channels** (Telegram first, then Discord)
7. **Add pagination** to list endpoints and pages
8. **Add metric charts** to worker detail page

## Exact Next Tasks for Another AI

1. Run `npm install && npm run db:generate` to verify setup
2. Start with priority #1 or #2 above
3. Read `docs/ARCHITECTURE.md` for system understanding
4. Read `docs/DECISIONS.md` for context on why things are built this way
5. Check `apps/brain/src/adapters/types.ts` for the adapter interface contract
