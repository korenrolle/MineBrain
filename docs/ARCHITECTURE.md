# Architecture

## System Overview

MineBrain is a **monorepo** with two runtime applications and two shared packages:

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND (web)                     │
│  Next.js App Router                                  │
│  ├── Server Components (data fetching via Prisma)    │
│  ├── Client Components (interactivity)               │
│  └── Route Handlers (API endpoints)                  │
└────────────────────┬────────────────────────────────┘
                     │ Shared PostgreSQL database
┌────────────────────┴────────────────────────────────┐
│              BACKEND SERVICE (brain)                  │
│  Standalone Node.js process                          │
│  ├── WorkerMonitor (polls adapters, syncs state)     │
│  ├── RuleEngine (evaluates rules, creates alerts)    │
│  ├── ProfitabilityEngine (fetches/stores snapshots)  │
│  ├── AlertManager (creates/resolves alerts)          │
│  ├── ActionExecutor (dispatches worker commands)     │
│  └── AuditLogger (records all events)                │
└────────────────────┬────────────────────────────────┘
                     │
              ┌──────┴──────┐
              │ PostgreSQL  │
              │ (via Prisma)│
              └─────────────┘
```

## Application Boundaries

### `apps/web` — Dashboard & API

- **Role**: User-facing dashboard and lightweight API
- **Runtime**: Next.js (Node.js)
- **Responsibilities**:
  - Render dashboard pages (Server Components)
  - Handle user authentication
  - Expose REST API routes for client-side interactions
  - Read from database directly via Prisma (no separate API call needed for server components)

### `apps/brain` — Background Service

- **Role**: Mining automation brain
- **Runtime**: Standalone Node.js process
- **Responsibilities**:
  - Poll mining adapters for worker state on intervals
  - Record metric snapshots
  - Evaluate monitoring rules
  - Create/resolve alerts based on rule evaluation
  - Fetch profitability data
  - Execute (simulate) actions on workers
  - Log all decisions to audit trail

### `packages/database` — Prisma Schema & Client

- **Role**: Single source of truth for database schema and client
- **Shared by**: web and brain

### `packages/shared` — Types & Constants

- **Role**: Shared TypeScript types, enums, and constants
- **Shared by**: web and brain

## Data Flow

### Worker Monitoring Loop

```
1. Brain service timer fires (every 30s)
2. WorkerMonitor calls MiningAdapter.getWorkerStates()
3. For each worker state:
   a. Update worker record in database
   b. Create WorkerMetric snapshot
   c. Log status changes to audit trail
```

### Rule Evaluation Loop

```
1. Brain service timer fires (every 60s)
2. RuleEngine fetches all enabled rules
3. For each rule × applicable worker:
   a. Evaluate rule condition
   b. Record RuleEvaluation
   c. If triggered: create Alert via AlertManager
   d. If cleared: auto-resolve existing Alert
   e. Log to audit trail
```

### Profitability Loop

```
1. Brain service timer fires (every 5m)
2. ProfitabilityEngine calls ProfitabilityAdapter.getProfitability()
3. Store snapshots for each coin/algo pair
```

### User Actions (via Dashboard)

```
1. User clicks action in dashboard
2. Client calls API route (e.g., POST /api/workers/:id/actions)
3. Route handler creates Action record (SIMULATED in V1)
4. Audit log entry created
5. Client refreshes to see updated state
```

## Adapter Architecture

Adapters abstract external integrations behind clean interfaces:

```typescript
interface MiningAdapter {
  getWorkerStates(): Promise<WorkerState[]>;
  sendCommand(workerId: string, command: WorkerCommand): Promise<CommandResult>;
}

interface ProfitabilityAdapter {
  getProfitability(): Promise<CoinProfitability[]>;
}
```

**V1 Status**: Mock implementations (`MockMiningAdapter`, `MockProfitabilityAdapter`).

**To add a live integration**: Implement the interface and swap it in `apps/brain/src/index.ts`.

## Database Schema

10 core tables:

| Table | Purpose |
|-------|---------|
| `users` | Admin authentication |
| `workers` | Mining rig registry and current state |
| `worker_metrics` | Time-series performance snapshots |
| `profitability_snapshots` | Coin profitability over time |
| `rules` | Monitoring rule definitions |
| `rule_evaluations` | Rule evaluation history |
| `actions` | Worker commands and their results |
| `alerts` | Active/resolved alert instances |
| `audit_logs` | Complete event history |
| `integrations` | External service configurations |

## Authentication

MVP uses simple JWT-based auth:

1. User submits email/password to login page (Server Action)
2. Server validates against bcrypt hash in `users` table
3. JWT token set as httpOnly cookie (24h expiry)
4. Dashboard layout checks session on every page load
5. Unauthenticated users redirect to `/login`

## Frontend Architecture

- **App Router**: All pages under `src/app/`
- **Server Components by default**: Data fetched directly via Prisma
- **Client Components where needed**: Interactive elements (toggles, buttons with handlers)
- **Tailwind CSS**: Dark theme, utility-first styling
- **No client state library**: Server Components + `router.refresh()` for V1
