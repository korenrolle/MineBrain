import { ALERT_SEVERITY_META } from "@minebrain/shared";
import { cn } from "@/lib/utils";

export function AlertSeverityBadge({ severity }: { severity: string }) {
  const meta = ALERT_SEVERITY_META[severity] ?? {
    label: severity,
    color: "text-gray-400",
    bgColor: "bg-gray-400/10",
  };

  return (
    <span className={cn("badge", meta.bgColor, meta.color)}>
      {meta.label}
    </span>
  );
}
