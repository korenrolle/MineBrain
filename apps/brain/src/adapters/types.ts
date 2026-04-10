/**
 * Mining adapter interface — abstracts communication with mining platforms.
 * Implement this interface for HiveOS, minerstat, direct miner APIs, etc.
 */
export interface MiningAdapter {
  /** Fetch current state of all known workers */
  getWorkerStates(): Promise<WorkerState[]>;

  /** Send a command to a specific worker */
  sendCommand(workerId: string, command: WorkerCommand): Promise<CommandResult>;
}

export interface WorkerState {
  rigId: string;
  name: string;
  online: boolean;
  coin: string | null;
  algo: string | null;
  hashrate: number | null; // MH/s
  temperature: number | null; // celsius
  fanSpeed: number | null; // %
  powerDraw: number | null; // watts
  uptime: number | null; // seconds
  acceptedShares: number | null;
  rejectedShares: number | null;
}

export type WorkerCommand =
  | { type: "switch_coin"; coin: string; algo: string }
  | { type: "restart" }
  | { type: "pause" }
  | { type: "resume" };

export interface CommandResult {
  success: boolean;
  message: string;
}

/**
 * Profitability adapter interface — abstracts fetching profitability data.
 * Implement for WhatToMine, NiceHash, custom calculators, etc.
 */
export interface ProfitabilityAdapter {
  /** Fetch current profitability for known coins/algos */
  getProfitability(): Promise<CoinProfitability[]>;
}

export interface CoinProfitability {
  coin: string;
  algo: string;
  revenuePerMh: number; // USD per MH/s per day
  networkDifficulty?: number;
  networkHashrate?: number;
  coinPrice?: number;
}
