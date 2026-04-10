# Decisions Log

## Architecture Decisions

### 1. Monorepo with npm workspaces + Turborepo

**Decision**: Use a monorepo rather than separate repos for frontend, backend, and shared code.

**Rationale**: The web app and brain service share the database client and type definitions. A monorepo keeps them in sync without publishing packages. Turborepo handles build orchestration. npm workspaces chosen over pnpm/yarn for simplicity.

**Tradeoff**: Slightly more complex initial setup, but much easier long-term maintenance.

### 2. Separate backend "brain" service

**Decision**: Keep the mining automation logic in a standalone Node.js service, not inside Next.js API routes or middleware.

**Rationale**: The brain service runs continuous polling loops, timer-based rule evaluation, and background work that doesn't belong in a request/response web server. Separating it allows independent scaling, restarts, and monitoring. Next.js handles user-facing concerns only.

**Tradeoff**: Two processes to run in development. Acceptable for the architectural clarity it provides.

### 3. PostgreSQL + Prisma

**Decision**: Use PostgreSQL for all data storage with Prisma as the ORM.

**Rationale**: PostgreSQL handles both operational data and time-series snapshots well enough for MVP scale. Prisma provides type-safe queries, schema management, and migrations. No need for a separate time-series DB (like InfluxDB) until scale demands it.

**Tradeoff**: Metric snapshots will grow large over time. Future optimization: add retention policies or move to TimescaleDB.

### 4. Server Components for data fetching

**Decision**: Use Next.js Server Components to query the database directly rather than building a full API layer between frontend and database.

**Rationale**: Server Components can call Prisma directly, eliminating an entire network hop and API layer for read operations. API routes exist only for client-side mutations (alert actions, rule toggles).

**Tradeoff**: Tighter coupling between frontend and database in the web app. Acceptable because they share the same Prisma client package.

### 5. Mock adapters with clean interfaces

**Decision**: Build adapter interfaces first, implement mocks, and swap for live implementations later.

**Rationale**: Live integrations (HiveOS, WhatToMine) require API keys, accounts, and real hardware. Mocking allows the entire system to be developed and tested end-to-end without external dependencies. The interfaces are production-shaped.

**Tradeoff**: Mock data is static/random and doesn't represent real mining behavior.

### 6. All actions are SIMULATED in V1

**Decision**: The ActionExecutor records actions as "SIMULATED" rather than sending real commands.

**Rationale**: Sending real commands to mining rigs is dangerous without thorough testing and confirmation flows. Simulation allows the full action pipeline to be exercised safely.

**Tradeoff**: No live worker control until a live adapter is wired.

### 7. JWT auth with httpOnly cookies

**Decision**: Simple JWT-based authentication stored in httpOnly cookies.

**Rationale**: MVP needs admin-only access. JWT + cookie is simple, stateless, and secure enough. No need for NextAuth.js or similar for a single-user system.

**Tradeoff**: No refresh token rotation, no session invalidation server-side. Acceptable for MVP admin-only use.

### 8. Dark theme, data-dense dashboard

**Decision**: Dark UI theme from the start, designed for data density.

**Rationale**: Mining operators typically use dark interfaces and need to see many metrics at a glance. The dashboard prioritizes information density over visual flair.

**Tradeoff**: No light mode. Can be added later with Tailwind's dark mode utilities.

### 9. No client state management library

**Decision**: Use Server Components for data + `router.refresh()` for mutations instead of React Query, Zustand, etc.

**Rationale**: MVP has no complex client-side state. Server Components fetch fresh data on every navigation. Client components call API routes and refresh. Adding a state library would be premature complexity.

**Tradeoff**: No optimistic updates, no real-time streaming. These can be added with SWR or React Query when needed.

### 10. Audit logging is non-optional

**Decision**: Every significant action, rule trigger, alert, and state change is logged to the audit trail.

**Rationale**: Mining operations involve real money. Full audit transparency is critical for debugging, accountability, and AI handoff. The audit log is the source of truth for "what happened and why."

**Tradeoff**: More database writes. Acceptable — audit logging should never be skipped.

### 11. Polling-based monitoring (not event-driven)

**Decision**: The brain service polls for worker state on fixed intervals rather than subscribing to events.

**Rationale**: Most mining platform APIs are pull-based (HiveOS, minerstat). A polling architecture matches the real integration pattern. Event-driven can be layered on top later if platforms support webhooks.

**Tradeoff**: Slightly delayed detection (up to 30s for worker state changes). Acceptable for V1.

### 12. Single-file rule evaluation

**Decision**: All rule types are evaluated in a single `RuleEngine` class with a switch statement.

**Rationale**: With 5 rule types, a plugin architecture would be over-engineering. The switch is clear, easy to extend, and easy for another AI to understand.

**Tradeoff**: If rule types grow to 20+, refactor to a rule registry pattern.

### 13. Logout via fetch() + client-side redirect, not form action

**Decision**: The sidebar logout button uses `fetch("/api/auth/logout", { method: "POST" })` followed by `router.push("/login")`, rather than a `<form action="...">` submission.

**Rationale**: The sidebar is a client component (required for `usePathname` to highlight the active nav item). In Next.js 15, a `<form action="/api/...">` inside a client component does not behave like a traditional HTML form POST — Next.js intercepts it and treats it as a server action reference, which fails when pointed at an API route URL string. Using explicit `fetch()` is the correct pattern for client components calling Route Handlers.

**Tradeoff**: Requires the logout API route to return JSON instead of using `redirect()`. The client handles navigation. This is the standard pattern for client-side mutations in Next.js.

### 14. Mutation API routes use try-catch, GET routes do not

**Decision**: Routes that call `prisma.update()` or `prisma.delete()` (alert acknowledge, alert resolve, rule toggle) are wrapped in try-catch and return 404 on Prisma `P2025` errors. GET routes that use `findMany` or `count` are not wrapped.

**Rationale**: `prisma.update({ where: { id } })` throws if the record doesn't exist. Without a try-catch, this produces an unhandled 500 with a raw Prisma error message in the response. `prisma.findMany({ where: { ... } })` never throws for missing records — it returns an empty array. So GET routes are inherently safe against invalid IDs, while mutation routes are not.

**Tradeoff**: GET routes will still return raw 500s on actual database connection failures. This is acceptable for MVP — a dead database is an infrastructure problem, not an application logic problem.

### 15. API route protection via middleware + shared token verifier

**Decision**: Protect Route Handlers centrally with `middleware.ts` for `/api/*` and explicitly exempt `/api/auth/*`.

**Rationale**: Route-level session checks duplicate quickly and are easy to miss as APIs grow. Middleware gives one enforcement point and a consistent 401 JSON shape for unauthenticated calls. Token verification is shared via `lib/session-token.ts` to keep auth logic reusable between middleware and server-side session helpers.

**Tradeoff**: Middleware auth enforcement depends on cookie/JWT verification at the edge/runtime boundary and is intentionally cookie-based (not bearer token support in V1.1).

### 16. Profitability switching remains recommendation-only with deduped alerting

**Decision**: Wire profitability recommendations into the recurring brain loop, but persist them as alerts + audit entries (no live switch execution).

**Rationale**: This makes profitability intelligence operationally visible while keeping V1.1 safe. Recommendations are surfaced in existing UI without enabling risky automation. Duplicate suppression is done by worker-scoped source and a recommendation signature in alert metadata, preventing cycle-by-cycle alert spam when market deltas are unchanged.

**Tradeoff**: Recommendations are not yet represented as first-class `rule_evaluations` tied to a specific `Rule` row; they are represented through alerts/audit until profitability rule binding is formalized.
