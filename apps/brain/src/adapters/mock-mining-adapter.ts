import type {
  MiningAdapter,
  WorkerState,
  WorkerCommand,
  CommandResult,
} from "./types.js";

/**
 * Mock mining adapter that simulates worker data.
 * Replace with HiveOS/minerstat adapter for production.
 */
export class MockMiningAdapter implements MiningAdapter {
  private workers: WorkerState[] = [
    {
      rigId: "hive-001",
      name: "Rig Alpha",
      online: true,
      coin: "KAS",
      algo: "kheavyhash",
      hashrate: 1250 + Math.random() * 50,
      temperature: 60 + Math.random() * 5,
      fanSpeed: 68 + Math.floor(Math.random() * 5),
      powerDraw: 315 + Math.random() * 10,
      uptime: 86400,
      acceptedShares: 15420,
      rejectedShares: 12,
    },
    {
      rigId: "hive-002",
      name: "Rig Beta",
      online: true,
      coin: "ETC",
      algo: "etchash",
      hashrate: 615 + Math.random() * 20,
      temperature: 56 + Math.random() * 4,
      fanSpeed: 63 + Math.floor(Math.random() * 5),
      powerDraw: 275 + Math.random() * 10,
      uptime: 172800,
      acceptedShares: 8930,
      rejectedShares: 45,
    },
    {
      rigId: "hive-003",
      name: "Rig Gamma",
      online: false, // simulates offline worker
      coin: "RVN",
      algo: "kawpow",
      hashrate: null,
      temperature: null,
      fanSpeed: null,
      powerDraw: null,
      uptime: null,
      acceptedShares: null,
      rejectedShares: null,
    },
    {
      rigId: "hive-004",
      name: "Rig Delta",
      online: true,
      coin: "KAS",
      algo: "kheavyhash",
      hashrate: 200 + Math.random() * 20, // abnormally low
      temperature: 87 + Math.random() * 3, // dangerously high
      fanSpeed: 100,
      powerDraw: 345 + Math.random() * 10,
      uptime: 3600,
      acceptedShares: 320,
      rejectedShares: 18,
    },
  ];

  async getWorkerStates(): Promise<WorkerState[]> {
    // Simulate slight variation each poll
    return this.workers.map((w) => {
      if (!w.online) return { ...w };
      return {
        ...w,
        hashrate: w.hashrate ? w.hashrate + (Math.random() - 0.5) * 10 : null,
        temperature: w.temperature
          ? w.temperature + (Math.random() - 0.5) * 2
          : null,
        powerDraw: w.powerDraw
          ? w.powerDraw + (Math.random() - 0.5) * 5
          : null,
        acceptedShares: w.acceptedShares
          ? w.acceptedShares + Math.floor(Math.random() * 5)
          : null,
      };
    });
  }

  async sendCommand(
    _workerId: string,
    command: WorkerCommand
  ): Promise<CommandResult> {
    // Mock: always succeed with simulation note
    return {
      success: true,
      message: `[SIMULATED] Command "${command.type}" sent successfully`,
    };
  }
}
