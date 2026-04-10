import type { PrismaClient, Prisma } from "@minebrain/database";
import { DEFAULT_THRESHOLDS } from "@minebrain/shared";
import type { ProfitabilityAdapter } from "../adapters/types.js";
import type { AuditLogger } from "../audit/audit-logger.js";
import type { AlertManager } from "../alerts/alert-manager.js";

/**
 * Fetches profitability data from adapter and stores snapshots.
 * Also evaluates profitability-based coin switch recommendations (simulation-only in V1.1).
 */
export class ProfitabilityEngine {
  constructor(
    private prisma: PrismaClient,
    private adapter: ProfitabilityAdapter,
    private audit: AuditLogger,
    private alertManager: AlertManager
  ) {}

  async fetch(): Promise<void> {
    try {
      const data = await this.adapter.getProfitability();

      for (const coin of data) {
        await this.prisma.profitabilitySnapshot.create({
          data: {
            coin: coin.coin,
            algo: coin.algo,
            revenuePerMh: coin.revenuePerMh,
            networkDifficulty: coin.networkDifficulty ?? null,
            networkHashrate: coin.networkHashrate ?? null,
            coinPrice: coin.coinPrice ?? null,
            source: "mock",
          },
        });
      }

      console.log(`[Profitability] Stored ${data.length} coin snapshots`);
    } catch (err) {
      console.error("[Profitability] Fetch error:", err);
    }
  }

  /**
   * Evaluate if any worker should switch coins for better profitability.
   * Returns recommendations — does not auto-switch in V1.
   */
  async evaluateSwitching(): Promise<SwitchRecommendation[]> {
    const workers = await this.prisma.worker.findMany({
      where: { status: "ONLINE" },
    });

    // Get latest profitability for each coin
    const latestProfit = await this.getLatestProfitability();
    const recommendations: SwitchRecommendation[] = [];

    for (const worker of workers) {
      if (!worker.currentCoin) continue;

      const currentProfit = latestProfit.get(worker.currentCoin);
      if (!currentProfit) continue;

      // Find best alternative
      let bestCoin = worker.currentCoin;
      let bestRevenue = currentProfit.revenuePerMh;

      for (const [coin, data] of latestProfit) {
        if (coin !== worker.currentCoin && data.revenuePerMh > bestRevenue) {
          bestCoin = coin;
          bestRevenue = data.revenuePerMh;
        }
      }

      if (bestCoin !== worker.currentCoin) {
        const improvement =
          ((bestRevenue - currentProfit.revenuePerMh) /
            currentProfit.revenuePerMh) *
          100;

        recommendations.push({
          workerId: worker.id,
          workerName: worker.name,
          currentCoin: worker.currentCoin,
          recommendedCoin: bestCoin,
          improvementPercent: Math.round(improvement * 10) / 10,
          currentRevenue: currentProfit.revenuePerMh,
          recommendedRevenue: bestRevenue,
        });
      }
    }

    return recommendations;
  }

  /**
   * Runs recommendation logic with threshold + dedupe suppression.
   * Creates/updates alerts and audit records to surface recommendations in UI.
   */
  async processRecommendations(
    minImprovementPercent = DEFAULT_THRESHOLDS.minProfitImprovementPercent
  ): Promise<void> {
    const recommendations = await this.evaluateSwitching();
    const qualifying = recommendations.filter(
      (r) => r.improvementPercent >= minImprovementPercent
    );

    const qualifyingWorkerIds = new Set(qualifying.map((r) => r.workerId));

    for (const recommendation of qualifying) {
      await this.upsertRecommendationAlert(recommendation, minImprovementPercent);
      await this.recordRecommendationEvaluation(
        recommendation,
        minImprovementPercent
      );
    }

    // Resolve old profitability recommendations if worker is no longer above threshold
    const activeProfitAlerts = await this.prisma.alert.findMany({
      where: {
        source: { startsWith: "profitability:worker:" },
        status: "ACTIVE",
      },
      select: { id: true, workerId: true },
    });

    for (const alert of activeProfitAlerts) {
      if (!alert.workerId || qualifyingWorkerIds.has(alert.workerId)) {
        continue;
      }
      await this.alertManager.resolve(alert.id, "system");
    }
  }

  private async upsertRecommendationAlert(
    recommendation: SwitchRecommendation,
    threshold: number
  ) {
    const source = `profitability:worker:${recommendation.workerId}`;
    const signature = this.recommendationSignature(recommendation);

    const existing = await this.prisma.alert.findFirst({
      where: {
        workerId: recommendation.workerId,
        source,
        status: "ACTIVE",
      },
    });

    // Duplicate suppression: if recommendation has not changed, skip writes this cycle.
    if (existing?.metadata && this.readSignature(existing.metadata) === signature) {
      return;
    }

    const message = `${recommendation.workerName} can improve profitability by ${recommendation.improvementPercent}%: ${recommendation.currentCoin} → ${recommendation.recommendedCoin}.`;
    const metadata: Prisma.InputJsonValue = {
      ...recommendation,
      thresholdPercent: threshold,
      recommendationSignature: signature,
      reason: "best_coin_revenue_exceeds_threshold",
    };

    if (existing) {
      await this.prisma.alert.update({
        where: { id: existing.id },
        data: {
          severity: "INFO",
          title: `Profitability switch recommended: ${recommendation.workerName}`,
          message,
          metadata,
        },
      });
      return;
    }

    await this.alertManager.create({
      workerId: recommendation.workerId,
      severity: "INFO",
      title: `Profitability switch recommended: ${recommendation.workerName}`,
      message,
      source,
      metadata,
    });
  }

  private async recordRecommendationEvaluation(
    recommendation: SwitchRecommendation,
    threshold: number
  ) {
    await this.audit.log({
      entityType: "rule",
      entityId: null,
      action: "profitability_switch_recommended",
      details: {
        ...recommendation,
        thresholdPercent: threshold,
        decision: "recommend_only",
        reason:
          "recommended coin revenue-per-MH exceeds current coin by configured threshold",
      },
      performedBy: "system",
    });
  }

  private recommendationSignature(recommendation: SwitchRecommendation): string {
    return [
      recommendation.workerId,
      recommendation.currentCoin,
      recommendation.recommendedCoin,
      recommendation.improvementPercent,
    ].join(":");
  }

  private readSignature(metadata: unknown): string | null {
    if (!metadata || typeof metadata !== "object") return null;
    const value = (metadata as Record<string, unknown>).recommendationSignature;
    return typeof value === "string" ? value : null;
  }

  private async getLatestProfitability(): Promise<
    Map<string, { revenuePerMh: number }>
  > {
    const snapshots = await this.prisma.profitabilitySnapshot.findMany({
      orderBy: { recordedAt: "desc" },
      distinct: ["coin"],
    });

    const map = new Map<string, { revenuePerMh: number }>();
    for (const s of snapshots) {
      map.set(s.coin, { revenuePerMh: s.revenuePerMh });
    }
    return map;
  }
}

export interface SwitchRecommendation {
  workerId: string;
  workerName: string;
  currentCoin: string;
  recommendedCoin: string;
  improvementPercent: number;
  currentRevenue: number;
  recommendedRevenue: number;
}
