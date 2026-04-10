import type { PrismaClient } from "@minebrain/database";
import type { MiningAdapter } from "../adapters/types.js";
import type { AuditLogger } from "../audit/audit-logger.js";

/**
 * Polls mining adapter for worker state and syncs to database.
 * Also records metric snapshots for time-series history.
 */
export class WorkerMonitor {
  constructor(
    private prisma: PrismaClient,
    private adapter: MiningAdapter,
    private audit: AuditLogger
  ) {}

  async poll(): Promise<void> {
    try {
      const states = await this.adapter.getWorkerStates();

      for (const state of states) {
        // Find worker by rigId
        const worker = await this.prisma.worker.findFirst({
          where: { rigId: state.rigId },
        });

        if (!worker) {
          console.log(
            `[Monitor] Unknown rig ${state.rigId}, skipping`
          );
          continue;
        }

        // Update worker current state
        const newStatus = state.online ? "ONLINE" : "OFFLINE";
        const statusChanged = worker.status !== newStatus;

        await this.prisma.worker.update({
          where: { id: worker.id },
          data: {
            status: newStatus,
            currentCoin: state.coin,
            currentAlgo: state.algo,
            hashrate: state.hashrate,
            temperature: state.temperature,
            fanSpeed: state.fanSpeed,
            powerDraw: state.powerDraw,
            uptime: state.uptime,
            lastSeenAt: state.online ? new Date() : worker.lastSeenAt,
          },
        });

        // Record metric snapshot
        await this.prisma.workerMetric.create({
          data: {
            workerId: worker.id,
            hashrate: state.hashrate,
            temperature: state.temperature,
            fanSpeed: state.fanSpeed,
            powerDraw: state.powerDraw,
            acceptedShares: state.acceptedShares,
            rejectedShares: state.rejectedShares,
            coin: state.coin,
            algo: state.algo,
          },
        });

        if (statusChanged) {
          await this.audit.log({
            entityType: "worker",
            entityId: worker.id,
            action: "status_changed",
            details: {
              from: worker.status,
              to: newStatus,
              rigId: state.rigId,
            },
          });
        }
      }
    } catch (err) {
      console.error("[Monitor] Poll error:", err);
    }
  }
}
