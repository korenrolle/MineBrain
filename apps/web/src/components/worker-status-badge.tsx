import { WORKER_STATUS_META } from "@minebrain/shared";
import { cn } from "@/lib/utils";

export function WorkerStatusBadge({ status }: { status: string }) {
  const meta = WORKER_STATUS_META[status] ?? {
    label: status,
    color: "text-gray-400",
    bgColor: "bg-gray-400/10",
  };

  return (
    <span className={cn("badge", meta.bgColor, meta.color)}>
      <span
        className={cn(
          "mr-1.5 inline-block h-1.5 w-1.5 rounded-full",
          meta.color.replace("text-", "bg-")
        )}
      />
      {meta.label}
    </span>
  );
}
