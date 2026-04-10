import type { PrismaClient, Prisma, Worker, Rule } from "@minebrain/database";
import type { RuleConfig } from "@minebrain/shared";
import type { AlertManager } from "../alerts/alert-manager.js";
import type { ActionExecutor } from "../actions/action-executor.js";
import type { AuditLogger } from "../audit/audit-logger.js";

/**
 * Evaluates all enabled rules against current worker state.
 * Creates alerts and recommends/triggers actions when rules fire.
 */
export class RuleEngine {
  constructor(
    private prisma: PrismaClient,
    private alertManager: AlertManager,
    private actionExecutor: ActionExecutor,
    private audit: AuditLogger
  ) {}

  async evaluate(): Promise<void> {
    try {
      const rules = await this.prisma.rule.findMany({
        where: { enabled: true },
      });

      const workers = await this.prisma.worker.findMany({
        where: { status: { not: "MAINTENANCE" } },
      });

      for (const rule of rules) {
        const config = rule.config as RuleConfig;
        const targetWorkers = config.workerIds?.length
          ? workers.filter((w) => config.workerIds!.includes(w.id))
          : workers;

        for (const worker of targetWorkers) {
          const result = this.evaluateRule(rule, worker, config);

          // Log evaluation
          await this.prisma.ruleEvaluation.create({
            data: {
              ruleId: rule.id,
              workerId: worker.id,
              triggered: result.triggered,
              details: result.details as Prisma.InputJsonValue,
            },
          });

          if (result.triggered) {
            await this.handleTriggered(rule, worker, result);
          } else {
            // Auto-resolve alerts when condition clears
            await this.alertManager.resolveBySource(
              `rule:${rule.id}`,
              worker.id
            );
          }
        }
      }
    } catch (err) {
      console.error("[RuleEngine] Evaluation error:", err);
    }
  }

  private evaluateRule(
    rule: Rule,
    worker: Worker,
    config: RuleConfig
  ): EvalResult {
    switch (rule.type) {
      case "WORKER_OFFLINE":
        return this.evalOffline(worker, config);
      case "TEMP_HIGH":
        return this.evalTempHigh(worker, config);
      case "HASHRATE_LOW":
        return this.evalHashrateLow(worker, config);
      case "REJECTED_SHARES_HIGH":
        // Requires recent metrics — simplified for V1
        return { triggered: false, details: { reason: "needs_metric_history" } };
      case "PROFITABILITY_SWITCH":
        // Handled by ProfitabilityEngine
        return { triggered: false, details: { reason: "handled_by_profitability_engine" } };
      default:
        return { triggered: false, details: { reason: "unknown_rule_type" } };
    }
  }

  private evalOffline(worker: Worker, config: RuleConfig): EvalResult {
    if (worker.status === "ONLINE") {
      return { triggered: false, details: { status: worker.status } };
    }

    const threshold = config.offlineThresholdSeconds ?? 300;
    const lastSeen = worker.lastSeenAt?.getTime() ?? 0;
    const offlineSeconds = (Date.now() - lastSeen) / 1000;

    return {
      triggered: offlineSeconds > threshold,
      details: {
        offlineSeconds: Math.round(offlineSeconds),
        threshold,
        lastSeenAt: worker.lastSeenAt?.toISOString(),
      },
    };
  }

  private evalTempHigh(worker: Worker, config: RuleConfig): EvalResult {
    if (worker.temperature === null) {
      return { triggered: false, details: { reason: "no_temperature_data" } };
    }

    const maxTemp = config.maxTemperature ?? 85;
    return {
      triggered: worker.temperature > maxTemp,
      details: {
        temperature: worker.temperature,
        maxTemperature: maxTemp,
      },
    };
  }

  private evalHashrateLow(worker: Worker, config: RuleConfig): EvalResult {
    if (worker.hashrate === null || worker.status !== "ONLINE") {
      return { triggered: false, details: { reason: "no_hashrate_data" } };
    }

    // V1: use absolute threshold if set, otherwise skip percent-based
    if (config.minHashrate !== undefined) {
      return {
        triggered: worker.hashrate < config.minHashrate,
        details: {
          hashrate: worker.hashrate,
          minHashrate: config.minHashrate,
        },
      };
    }

    // Percent-based would need baseline hashrate per worker — V2 feature
    return { triggered: false, details: { reason: "percent_based_needs_baseline" } };
  }

  private async handleTriggered(
    rule: Rule,
    worker: Worker,
    result: EvalResult
  ): Promise<void> {
    await this.alertManager.create({
      workerId: worker.id,
      severity: rule.severity as "INFO" | "WARNING" | "CRITICAL",
      title: `${rule.name}: ${worker.name}`,
      message: this.buildMessage(rule, worker, result),
      source: `rule:${rule.id}`,
      metadata: result.details as Prisma.InputJsonValue,
    });

    await this.audit.log({
      entityType: "rule",
      entityId: rule.id,
      action: "triggered",
      details: {
        workerId: worker.id,
        workerName: worker.name,
        ruleType: rule.type,
        ...(result.details as Record<string, Prisma.InputJsonValue>),
      },
    });
  }

  private buildMessage(
    rule: Rule,
    worker: Worker,
    result: EvalResult
  ): string {
    const details = result.details as Record<string, unknown>;
    switch (rule.type) {
      case "WORKER_OFFLINE":
        return `${worker.name} has been offline for ${details.offlineSeconds}s (threshold: ${details.threshold}s)`;
      case "TEMP_HIGH":
        return `${worker.name} temperature is ${details.temperature}°C (max: ${details.maxTemperature}°C)`;
      case "HASHRATE_LOW":
        return `${worker.name} hashrate is ${details.hashrate} MH/s (min: ${details.minHashrate} MH/s)`;
      default:
        return `Rule "${rule.name}" triggered for ${worker.name}`;
    }
  }
}

interface EvalResult {
  triggered: boolean;
  details: Record<string, unknown>;
}
