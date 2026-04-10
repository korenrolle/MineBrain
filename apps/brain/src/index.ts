import { prisma } from "@minebrain/database";
import { INTERVALS } from "@minebrain/shared";
import { WorkerMonitor } from "./monitors/worker-monitor.js";
import { RuleEngine } from "./engines/rule-engine.js";
import { ProfitabilityEngine } from "./engines/profitability-engine.js";
import { MockMiningAdapter } from "./adapters/mock-mining-adapter.js";
import { MockProfitabilityAdapter } from "./adapters/mock-profitability-adapter.js";
import { AlertManager } from "./alerts/alert-manager.js";
import { ActionExecutor } from "./actions/action-executor.js";
import { AuditLogger } from "./audit/audit-logger.js";

async function main() {
  console.log("[MineBrain] Starting brain service...");

  const audit = new AuditLogger(prisma);
  const alertManager = new AlertManager(prisma, audit);
  const actionExecutor = new ActionExecutor(prisma, audit);

  // Adapters — swap mock for live implementations later
  const miningAdapter = new MockMiningAdapter();
  const profitabilityAdapter = new MockProfitabilityAdapter();

  const workerMonitor = new WorkerMonitor(prisma, miningAdapter, audit);
  const ruleEngine = new RuleEngine(prisma, alertManager, actionExecutor, audit);
  const profitabilityEngine = new ProfitabilityEngine(
    prisma,
    profitabilityAdapter,
    audit,
    alertManager
  );

  // Poll intervals from env or defaults
  const pollInterval =
    Number(process.env.BRAIN_POLL_INTERVAL_MS) || INTERVALS.workerPoll;
  const ruleInterval =
    Number(process.env.BRAIN_RULE_EVAL_INTERVAL_MS) || INTERVALS.ruleEval;
  const profitInterval = INTERVALS.profitabilityFetch;

  // Start polling loops
  console.log(`[MineBrain] Worker poll interval: ${pollInterval}ms`);
  console.log(`[MineBrain] Rule eval interval: ${ruleInterval}ms`);
  console.log(`[MineBrain] Profitability fetch interval: ${profitInterval}ms`);

  const runProfitabilityCycle = async () => {
    await profitabilityEngine.fetch();
    await profitabilityEngine.processRecommendations();
  };

  // Initial runs
  await workerMonitor.poll();
  await ruleEngine.evaluate();
  await runProfitabilityCycle();

  // Recurring loops
  const workerTimer = setInterval(() => workerMonitor.poll(), pollInterval);
  const ruleTimer = setInterval(() => ruleEngine.evaluate(), ruleInterval);
  const profitTimer = setInterval(() => runProfitabilityCycle(), profitInterval);

  await audit.log({
    entityType: "system",
    action: "brain_started",
    details: { pollInterval, ruleInterval, profitInterval },
    performedBy: "system",
  });

  console.log("[MineBrain] Brain service running.");

  // Graceful shutdown
  const shutdown = async () => {
    console.log("[MineBrain] Shutting down...");
    clearInterval(workerTimer);
    clearInterval(ruleTimer);
    clearInterval(profitTimer);
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[MineBrain] Fatal error:", err);
  process.exit(1);
});
