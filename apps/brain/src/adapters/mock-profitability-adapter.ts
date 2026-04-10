import type { ProfitabilityAdapter, CoinProfitability } from "./types.js";

/**
 * Mock profitability adapter with realistic-looking data.
 * Replace with WhatToMine or custom API adapter for production.
 */
export class MockProfitabilityAdapter implements ProfitabilityAdapter {
  private baseData: CoinProfitability[] = [
    {
      coin: "KAS",
      algo: "kheavyhash",
      revenuePerMh: 0.042,
      coinPrice: 0.15,
      networkDifficulty: 2.85e15,
      networkHashrate: 285e12,
    },
    {
      coin: "ETC",
      algo: "etchash",
      revenuePerMh: 0.035,
      coinPrice: 28.5,
      networkDifficulty: 1.2e15,
      networkHashrate: 180e12,
    },
    {
      coin: "RVN",
      algo: "kawpow",
      revenuePerMh: 0.028,
      coinPrice: 0.032,
      networkDifficulty: 65000,
      networkHashrate: 4.5e12,
    },
    {
      coin: "ALPH",
      algo: "blake3",
      revenuePerMh: 0.051,
      coinPrice: 1.85,
      networkDifficulty: 5.2e12,
      networkHashrate: 22e12,
    },
    {
      coin: "NEXA",
      algo: "nexapow",
      revenuePerMh: 0.022,
      coinPrice: 0.00012,
      networkDifficulty: 1.8e9,
      networkHashrate: 15e9,
    },
    {
      coin: "DNX",
      algo: "dynexsolve",
      revenuePerMh: 0.038,
      coinPrice: 0.42,
      networkDifficulty: 320000,
      networkHashrate: 8e9,
    },
  ];

  async getProfitability(): Promise<CoinProfitability[]> {
    // Add slight random variation to simulate market movement
    return this.baseData.map((d) => ({
      ...d,
      revenuePerMh: d.revenuePerMh * (0.95 + Math.random() * 0.1),
      coinPrice: d.coinPrice ? d.coinPrice * (0.97 + Math.random() * 0.06) : undefined,
    }));
  }
}
