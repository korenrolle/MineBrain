# Roadmap

## V1 — MVP Foundation (CURRENT)

- [x] Monorepo architecture
- [x] Database schema (10 tables)
- [x] Backend brain service with mock adapters
- [x] Rule engine (offline, temp, hashrate)
- [x] Alert system with dedup and resolve flow
- [x] Action simulation framework
- [x] Dashboard with all core pages
- [x] JWT authentication
- [x] Audit trail

## V1.1 — Polish & Real Data

- [ ] Generate proper bcrypt password hash for seed
- [ ] Add pagination to all list views
- [ ] Add sorting and filtering to worker/alert tables
- [ ] Implement REJECTED_SHARES_HIGH rule
- [ ] Add per-worker expected hashrate baseline
- [ ] Add metric charts (hashrate, temp over time) on worker detail
- [ ] Error boundaries and loading states for all pages
- [ ] Real-time updates via Server-Sent Events

## V2 — First Live Integration

- [ ] HiveOS API adapter (first real mining platform)
- [ ] Worker auto-discovery from HiveOS
- [ ] Live worker state polling
- [ ] Live action execution (restart, switch coin)
- [ ] WhatToMine profitability adapter
- [ ] Profitability-based switch recommendations in dashboard

## V2.1 — Notifications

- [ ] Telegram bot integration for alerts
- [ ] Discord webhook integration
- [ ] Email alerts (SMTP or SendGrid)
- [ ] Notification preferences per alert severity
- [ ] Notification history log

## V3 — Multi-Platform & Pools

- [ ] Minerstat adapter
- [ ] NiceHash adapter
- [ ] Mining pool API integration (for payout tracking)
- [ ] Wallet balance tracking
- [ ] Revenue/expense dashboard
- [ ] Multi-farm support

## V3.1 — Advanced Automation

- [ ] Auto-switch based on profitability (with safeguards)
- [ ] Custom rule builder (UI)
- [ ] Scheduled maintenance windows
- [ ] Worker grouping and batch actions
- [ ] Power cost tracking and efficiency metrics

## V4 — Scale & Production

- [ ] Background job queue (BullMQ or similar)
- [ ] Redis caching for dashboard
- [ ] Multi-user support with role-based access
- [ ] API keys for external access
- [ ] Deployment guides (Docker, VPS, cloud)
- [ ] Monitoring and observability (service health)

## V5 — Intelligence

- [ ] Historical profitability trending
- [ ] Anomaly detection on hashrate/temp
- [ ] Predictive maintenance alerts
- [ ] Daily/weekly summary reports
- [ ] Mobile-responsive dashboard
