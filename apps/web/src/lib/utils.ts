/**
 * Format a hashrate number to a human-readable string.
 */
export function formatHashrate(mhs: number | null): string {
  if (mhs === null) return "—";
  if (mhs >= 1000000) return `${(mhs / 1000000).toFixed(2)} TH/s`;
  if (mhs >= 1000) return `${(mhs / 1000).toFixed(2)} GH/s`;
  return `${mhs.toFixed(1)} MH/s`;
}

/**
 * Format power in watts.
 */
export function formatPower(watts: number | null): string {
  if (watts === null) return "—";
  if (watts >= 1000) return `${(watts / 1000).toFixed(2)} kW`;
  return `${Math.round(watts)} W`;
}

/**
 * Format temperature.
 */
export function formatTemp(celsius: number | null): string {
  if (celsius === null) return "—";
  return `${Math.round(celsius)}°C`;
}

/**
 * Format relative time.
 */
export function formatRelativeTime(date: string | Date | null): string {
  if (!date) return "Never";
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

/**
 * Format uptime from seconds.
 */
export function formatUptime(seconds: number | null): string {
  if (seconds === null) return "—";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/**
 * Classnames helper (simple version, no dependency).
 */
export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
