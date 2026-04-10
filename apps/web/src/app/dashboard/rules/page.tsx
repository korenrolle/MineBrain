import { prisma } from "@minebrain/database";
import { PageHeader } from "@/components/page-header";
import { AlertSeverityBadge } from "@/components/alert-severity-badge";
import { RuleToggle } from "./rule-toggle";

export const dynamic = "force-dynamic";

export default async function RulesPage() {
  const rules = await prisma.rule.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      _count: {
        select: {
          evaluations: { where: { triggered: true } },
        },
      },
    },
  });

  return (
    <>
      <PageHeader
        title="Rules"
        description="Automated monitoring rules and thresholds"
      />

      <div className="space-y-4">
        {rules.map((rule) => {
          const config = rule.config as Record<string, unknown>;
          return (
            <div
              key={rule.id}
              className="card flex items-center justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold text-white">{rule.name}</h3>
                  <AlertSeverityBadge severity={rule.severity} />
                  <span className="badge bg-gray-800 text-gray-400">
                    {rule.type}
                  </span>
                </div>
                {rule.description && (
                  <p className="mt-1 text-sm text-gray-400">
                    {rule.description}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                  <span>
                    Config:{" "}
                    {Object.entries(config)
                      .map(([k, v]) => `${k}=${v}`)
                      .join(", ")}
                  </span>
                  <span>
                    Triggered {rule._count.evaluations} time
                    {rule._count.evaluations !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <RuleToggle ruleId={rule.id} enabled={rule.enabled} />
            </div>
          );
        })}
      </div>
    </>
  );
}
