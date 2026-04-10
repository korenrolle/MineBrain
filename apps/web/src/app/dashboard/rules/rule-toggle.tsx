"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function RuleToggle({
  ruleId,
  enabled,
}: {
  ruleId: string;
  enabled: boolean;
}) {
  const router = useRouter();
  const [isEnabled, setIsEnabled] = useState(enabled);

  async function toggle() {
    const newState = !isEnabled;
    setIsEnabled(newState);
    await fetch(`/api/rules/${ruleId}/toggle`, {
      method: "POST",
      body: JSON.stringify({ enabled: newState }),
      headers: { "Content-Type": "application/json" },
    });
    router.refresh();
  }

  return (
    <button
      onClick={toggle}
      className={cn(
        "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
        isEnabled ? "bg-brand-600" : "bg-gray-700"
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
          isEnabled ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}
