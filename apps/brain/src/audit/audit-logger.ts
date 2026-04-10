import type { PrismaClient, Prisma } from "@minebrain/database";

export interface AuditEntry {
  entityType: string;
  entityId?: string | null;
  action: string;
  details?: Prisma.InputJsonValue | null;
  performedBy?: string | null;
}

export class AuditLogger {
  constructor(private prisma: PrismaClient) {}

  async log(entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          entityType: entry.entityType,
          entityId: entry.entityId ?? null,
          action: entry.action,
          details: entry.details ?? undefined,
          performedBy: entry.performedBy ?? "system",
        },
      });
    } catch (err) {
      // Audit logging should not crash the service
      console.error("[Audit] Failed to log entry:", err);
    }
  }
}
