// ---- Worker ----

export type WorkerStatus = "ONLINE" | "OFFLINE" | "ERROR" | "MAINTENANCE";

export interface WorkerSummary {
  id: string;
  name: string;
  status: WorkerStatus;
  currentCoin: string | null;
  currentAlgo: string | null;
  hashrate: number | null;
  temperature: number | null;
  powerDraw: number | null;
  lastSeenAt: string | null;
}

export interface WorkerDetail extends WorkerSummary {
  rigId: string | null;
  ipAddress: string | null;
  fanSpeed: number | null;
  uptime: number | null;
  createdAt: string;
  updatedAt: string;
}

// ---- Metrics ----

export interface MetricSnapshot {
  id: string;
  workerId: string;
  hashrate: number | null;
  temperature: number | null;
  fanSpeed: number | null;
  powerDraw: number | null;
  acceptedShares: number | null;
  rejectedShares: number | null;
  coin: string | null;
  algo: string | null;
  recordedAt: string;
}

// ---- Profitability ----

export interface ProfitabilityData {
  coin: string;
  algo: string;
  revenuePerMh: number;
  coinPrice: number | null;
  source: string;
  recordedAt: string;
}

// ---- Rules ----

export type RuleType =
  | "WORKER_OFFLINE"
  | "TEMP_HIGH"
  | "HASHRATE_LOW"
  | "REJECTED_SHARES_HIGH"
  | "PROFITABILITY_SWITCH"
  | "CUSTOM";

export type RuleSeverity = "INFO" | "WARNING" | "CRITICAL";

export interface RuleConfig {
  // WORKER_OFFLINE: offlineThresholdSeconds
  offlineThresholdSeconds?: number;
  // TEMP_HIGH: maxTemperature
  maxTemperature?: number;
  // HASHRATE_LOW: minHashrate (MH/s), minHashratePercent (% of expected)
  minHashrate?: number;
  minHashratePercent?: number;
  // REJECTED_SHARES_HIGH: maxRejectedPercent
  maxRejectedPercent?: number;
  // PROFITABILITY_SWITCH: minImprovementPercent
  minImprovementPercent?: number;
  // target workers (empty = all)
  workerIds?: string[];
}

export interface RuleSummary {
  id: string;
  name: string;
  type: RuleType;
  severity: RuleSeverity;
  enabled: boolean;
  config: RuleConfig;
  description: string | null;
}

// ---- Actions ----

export type ActionType =
  | "SWITCH_COIN"
  | "RESTART_WORKER"
  | "PAUSE_WORKER"
  | "RESUME_WORKER"
  | "MARK_MAINTENANCE"
  | "CUSTOM";

export type ActionStatus =
  | "PENDING"
  | "EXECUTING"
  | "COMPLETED"
  | "FAILED"
  | "SIMULATED";

export interface ActionSummary {
  id: string;
  workerId: string;
  workerName?: string;
  type: ActionType;
  status: ActionStatus;
  params: Record<string, unknown> | null;
  result: Record<string, unknown> | null;
  triggeredBy: string | null;
  createdAt: string;
  completedAt: string | null;
}

// ---- Alerts ----

export type AlertSeverity = "INFO" | "WARNING" | "CRITICAL";
export type AlertStatus = "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";

export interface AlertSummary {
  id: string;
  workerId: string | null;
  workerName?: string;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  message: string;
  source: string;
  createdAt: string;
  resolvedAt: string | null;
}

// ---- Audit Log ----

export interface AuditEntry {
  id: string;
  entityType: string;
  entityId: string | null;
  action: string;
  details: Record<string, unknown> | null;
  performedBy: string | null;
  createdAt: string;
}

// ---- Dashboard ----

export interface DashboardStats {
  totalWorkers: number;
  onlineWorkers: number;
  offlineWorkers: number;
  errorWorkers: number;
  totalHashrate: number;
  totalPower: number;
  activeAlerts: number;
  recentActions: number;
}

// ---- API Responses ----

export interface ApiResponse<T> {
  data: T;
  error?: never;
}

export interface ApiError {
  data?: never;
  error: string;
  details?: string;
}

export type ApiResult<T> = ApiResponse<T> | ApiError;

// ---- Integration ----

export type IntegrationType =
  | "MINING_PLATFORM"
  | "POOL"
  | "PROFITABILITY"
  | "NOTIFICATION";

export interface IntegrationSummary {
  id: string;
  name: string;
  type: IntegrationType;
  provider: string;
  enabled: boolean;
  lastSyncAt: string | null;
}
