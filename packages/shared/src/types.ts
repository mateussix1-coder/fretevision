export enum AuditItemStatus {
  OK = "OK",
  OK_ROUNDING = "OK_ROUNDING",
  DIVERGENT = "DIVERGENT",
  MISSING_IN_A = "MISSING_IN_A",
  MISSING_IN_B = "MISSING_IN_B",
  WARNING = "WARNING",
  ERROR = "ERROR"
}

export enum AuditStatus {
  DRAFT = "DRAFT",
  UPLOADING = "UPLOADING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED"
}

export type AuditInput = {
  auditId: string;
  tenantId: string;
  companyId?: string | null;
  toleranceCents: number;
  reportAPath: string;
  reportBPath: string;
};

export type SourceRecord = {
  cte: string;
  companyValueCents: number;
  driverValueCents: number;
  page?: number | null;
  margin?: string | null;
  raw?: string | null;
};

export type AuditItem = {
  cte: string;
  status: AuditItemStatus;
  companyAValueCents: number | null;
  driverAValueCents: number | null;
  companyBValueCents: number | null;
  driverBValueCents: number | null;
  companyDifferenceCents: number | null;
  driverDifferenceCents: number | null;
  sourceA?: unknown;
  sourceB?: unknown;
  notes?: string | null;
};

export type AuditSummary = {
  totalItems: number;
  matchedItems: number;
  okItems: number;
  okRoundingItems: number;
  divergentItems: number;
  missingInAItems: number;
  missingInBItems: number;
  warningItems: number;
  errorItems: number;
  totalDifferenceCents: number;
};

export type AuditResult = {
  summary: AuditSummary;
  items: AuditItem[];
  warnings: string[];
  metadata: Record<string, unknown>;
};
