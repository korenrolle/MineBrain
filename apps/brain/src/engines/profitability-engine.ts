import type { PrismaClient } from "@minebrain/database";
import type { ProfitabilityAdapter } from "../adapters/types.js";
import type { AuditLogger } from "../audit/audit-logger.js";

/**
 * Fetches profitability data from adapter and stores snapshots.
 * In future versions, this will also evaluate profitability-based switching.
 */
export class ProfitabilityEngine {
  constructor(
    private prisma: PrismaClient,
    private adapter: ProfitabilityAdapter,
    private audit: AuditLogger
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

      console.log(
        `[Profitability] Stored ${data.length} coin snapshots`
      );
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
