import type { PrismaClient, Prisma } from "@minebrain/database";
import type { AlertSeverity } from "@minebrain/shared";
import type { AuditLogger } from "../audit/audit-logger.js";

export interface CreateAlertInput {
  workerId?: string | null;
  severity: AlertSeverity;
  title: string;
  message: string;
  source: string;
  metadata?: Prisma.InputJsonValue;
}

export class AlertManager {
  constructor(
    private prisma: PrismaClient,
    private audit: AuditLogger
  ) {}

  async create(input: CreateAlertInput): Promise<void> {
    // Avoid duplicate active alerts for the same worker + source
    const existing = await this.prisma.alert.findFirst({
      where: {
        workerId: input.workerId ?? undefined,
        source: input.source,
        status: "ACTIVE",
      },
    });

    if (existing) {
      return; // alert already active for this condition
    }

    const alert = await this.prisma.alert.create({
      data: {
        workerId: input.workerId ?? null,
        severity: input.severity,
        title: input.title,
        message: input.message,
        source: input.source,
        metadata: input.metadata ?? undefined,
      },
    });

    await this.audit.log({
      entityType: "alert",
      entityId: alert.id,
      action: "created",
      details: {
        title: input.title,
        severity: input.severity,
        workerId: input.workerId,
      },
    });

    console.log(`[Alert] ${input.severity}: ${input.title}`);
  }

  async resolve(alertId: string, resolvedBy?: string): Promise<void> {
    await this.prisma.alert.update({
      where: { id: alertId },
      data: { status: "RESOLVED", resolvedAt: new Date() },
    });

    await this.audit.log({
      entityType: "alert",
      entityId: alertId,
      action: "resolved",
      performedBy: resolvedBy ?? "system",
    });
  }

  async resolveBySource(source: string, workerId?: string): Promise<void> {
    const alerts = await this.prisma.alert.findMany({
      where: {
        source,
        workerId: workerId ?? undefined,
        status: "ACTIVE",
      },
    });

    for (const alert of alerts) {
      await this.resolve(alert.id);
    }
  }
}
