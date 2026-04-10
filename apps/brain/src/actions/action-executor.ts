import type { PrismaClient, Prisma } from "@minebrain/database";
import type { ActionType } from "@minebrain/shared";
import type { AuditLogger } from "../audit/audit-logger.js";

export interface ExecuteActionInput {
  workerId: string;
  type: ActionType;
  params?: Prisma.InputJsonValue;
  triggeredBy?: string;
}

/**
 * Executes actions on workers. In V1, all actions are SIMULATED.
 * When live adapters are wired, this will dispatch real commands.
 */
export class ActionExecutor {
  constructor(
    private prisma: PrismaClient,
    private audit: AuditLogger
  ) {}

  async execute(input: ExecuteActionInput): Promise<void> {
    const action = await this.prisma.action.create({
      data: {
        workerId: input.workerId,
        type: input.type,
        status: "SIMULATED", // V1: all actions are simulated
        params: input.params ?? undefined,
        triggeredBy: input.triggeredBy ?? "manual",
        completedAt: new Date(),
        result: {
          simulated: true,
          message: `Action "${input.type}" simulated for worker ${input.workerId}`,
        },
      },
    });

    await this.audit.log({
      entityType: "action",
      entityId: action.id,
      action: `${input.type}_simulated`,
      details: {
        workerId: input.workerId,
        params: input.params,
        triggeredBy: input.triggeredBy,
      },
    });

    console.log(
      `[Action] SIMULATED ${input.type} on worker ${input.workerId}`
    );
  }
}
