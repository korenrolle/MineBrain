"use client";

import { useRouter } from "next/navigation";

export function AlertActions({ alertId }: { alertId: string }) {
  const router = useRouter();

  async function acknowledge() {
    await fetch(`/api/alerts/${alertId}/acknowledge`, { method: "POST" });
    router.refresh();
  }

  async function resolve() {
    await fetch(`/api/alerts/${alertId}/resolve`, { method: "POST" });
    router.refresh();
  }

  return (
    <div className="flex justify-end gap-2">
      <button onClick={acknowledge} className="btn-secondary text-xs">
        Ack
      </button>
      <button onClick={resolve} className="btn-primary text-xs">
        Resolve
      </button>
    </div>
  );
}
