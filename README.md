# MineBrain

**Crypto Mining Command Center** — Monitor, automate, and optimize your mining operations from a single dashboard.

MineBrain is the brain above your mining rigs and mining software. It does not mine crypto itself. It monitors workers, tracks health and profitability, evaluates rules, triggers actions, and provides full audit transparency.

## Status

**V1 MVP** — Foundation build with mock adapters. All core domain logic is implemented with simulation mode. Ready for live adapter integration.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 + React 19 + TypeScript + Tailwind CSS |
| Backend | Node.js + TypeScript (standalone brain service) |
| Database | PostgreSQL + Prisma |
| Auth | JWT-based admin auth (MVP) |
| Monorepo | npm workspaces + Turborepo |

## Project Structure

```
MineBrain/
├── apps/
│   ├── web/          # Next.js dashboard + API routes
│   └── brain/        # Backend monitoring/automation service
├── packages/
│   ├── database/     # Prisma schema + client
│   └── shared/       # Shared types + constants
├── docs/             # Architecture, handoff, roadmap, decisions
└── turbo.json        # Turborepo config
```

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL database
- npm 10+

### Setup

```bash
# Clone and install
git clone <repo-url> && cd MineBrain
npm install

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL

# Set up database
npm run db:generate
npm run db:push
npm run db:seed

# Run development
npm run web:dev    # Dashboard at http://localhost:3000
npm run brain:dev  # Brain service (separate terminal)
```

### Default Login

- Email: `admin@minebrain.local`
- Password: `admin123`

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full system design.

## Domains

1. **Workers** — Rig monitoring, status tracking, health metrics
2. **Metrics** — Time-series snapshots of worker performance
3. **Profitability** — Coin profitability data ingestion and comparison
4. **Rules** — Automated monitoring rules with configurable thresholds
5. **Actions** — Worker commands (switch coin, restart, pause) — simulated in V1
6. **Alerts** — Severity-based alerting with acknowledgment flow
7. **Audit Trail** — Full transparency log of every system event

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — System design and data flow
- [Handoff](docs/HANDOFF.md) — Current state and how to continue
- [Roadmap](docs/ROADMAP.md) — Planned features and milestones
- [Decisions](docs/DECISIONS.md) — Why things were built this way
