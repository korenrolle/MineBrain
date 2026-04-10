// Supported coins and algorithms for V1
export const SUPPORTED_COINS = [
  { coin: "KAS", algo: "kheavyhash", name: "Kaspa" },
  { coin: "RVN", algo: "kawpow", name: "Ravencoin" },
  { coin: "ETC", algo: "etchash", name: "Ethereum Classic" },
  { coin: "ALPH", algo: "blake3", name: "Alephium" },
  { coin: "NEXA", algo: "nexapow", name: "Nexa" },
  { coin: "DNX", algo: "dynexsolve", name: "Dynex" },
] as const;

// Default rule thresholds
export const DEFAULT_THRESHOLDS = {
  offlineSeconds: 300, // 5 minutes
  maxTemperature: 85, // celsius
  minHashratePercent: 70, // % of expected
  maxRejectedPercent: 5, // %
  minProfitImprovementPercent: 15, // %
} as const;

// Polling intervals (ms)
export const INTERVALS = {
  workerPoll: 30_000, // 30s
  ruleEval: 60_000, // 1m
  profitabilityFetch: 300_000, // 5m
  metricSnapshot: 60_000, // 1m
} as const;

// Worker status labels and colors for UI
export const WORKER_STATUS_META: Record<
  string,
  { label: string; color: string; bgColor: string }
> = {
  ONLINE: { label: "Online", color: "text-emerald-400", bgColor: "bg-emerald-400/10" },
  OFFLINE: { label: "Offline", color: "text-red-400", bgColor: "bg-red-400/10" },
  ERROR: { label: "Error", color: "text-amber-400", bgColor: "bg-amber-400/10" },
  MAINTENANCE: { label: "Maintenance", color: "text-blue-400", bgColor: "bg-blue-400/10" },
};

export const ALERT_SEVERITY_META: Record<
  string,
  { label: string; color: string; bgColor: string }
> = {
  INFO: { label: "Info", color: "text-blue-400", bgColor: "bg-blue-400/10" },
  WARNING: { label: "Warning", color: "text-amber-400", bgColor: "bg-amber-400/10" },
  CRITICAL: { label: "Critical", color: "text-red-400", bgColor: "bg-red-400/10" },
};
