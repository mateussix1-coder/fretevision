import { AuditItem, AuditItemStatus, AuditResult, AuditSummary, SourceRecord } from "./types";

export function classifyAuditItem(
  existsA: boolean,
  existsB: boolean,
  companyDifferenceCents: number,
  driverDifferenceCents: number,
  toleranceCents: number
): AuditItemStatus {
  if (existsA && !existsB) return AuditItemStatus.MISSING_IN_B;
  if (existsB && !existsA) return AuditItemStatus.MISSING_IN_A;
  if (companyDifferenceCents === 0 && driverDifferenceCents === 0) return AuditItemStatus.OK;
  if (Math.abs(companyDifferenceCents) <= toleranceCents && Math.abs(driverDifferenceCents) <= toleranceCents) {
    return AuditItemStatus.OK_ROUNDING;
  }
  return AuditItemStatus.DIVERGENT;
}

export function compareAuditRecords(
  recordsA: SourceRecord[],
  recordsB: SourceRecord[],
  toleranceCents: number
): AuditResult {
  const byA = new Map(recordsA.map((record) => [record.cte, record]));
  const byB = new Map(recordsB.map((record) => [record.cte, record]));
  const ctes = [...new Set([...byA.keys(), ...byB.keys()])].sort((a, b) => Number(a) - Number(b));

  const items: AuditItem[] = ctes.map((cte) => {
    const a = byA.get(cte);
    const b = byB.get(cte);
    const companyDifferenceCents = (a?.companyValueCents ?? 0) - (b?.companyValueCents ?? 0);
    const driverDifferenceCents = (a?.driverValueCents ?? 0) - (b?.driverValueCents ?? 0);
    const status = classifyAuditItem(Boolean(a), Boolean(b), companyDifferenceCents, driverDifferenceCents, toleranceCents);

    return {
      cte,
      status,
      companyAValueCents: a?.companyValueCents ?? null,
      driverAValueCents: a?.driverValueCents ?? null,
      companyBValueCents: b?.companyValueCents ?? null,
      driverBValueCents: b?.driverValueCents ?? null,
      companyDifferenceCents,
      driverDifferenceCents,
      sourceA: a ?? null,
      sourceB: b ?? null,
      notes: status === AuditItemStatus.OK_ROUNDING ? "Diferenca dentro da tolerancia configurada." : null
    };
  });

  return {
    summary: summarizeItems(items),
    items,
    warnings: [],
    metadata: {
      engine: "typescript",
      toleranceCents
    }
  };
}

export function summarizeItems(items: AuditItem[]): AuditSummary {
  const count = (status: AuditItemStatus) => items.filter((item) => item.status === status).length;
  return {
    totalItems: items.length,
    matchedItems: items.filter((item) => item.sourceA && item.sourceB).length,
    okItems: count(AuditItemStatus.OK),
    okRoundingItems: count(AuditItemStatus.OK_ROUNDING),
    divergentItems: count(AuditItemStatus.DIVERGENT),
    missingInAItems: count(AuditItemStatus.MISSING_IN_A),
    missingInBItems: count(AuditItemStatus.MISSING_IN_B),
    warningItems: count(AuditItemStatus.WARNING),
    errorItems: count(AuditItemStatus.ERROR),
    totalDifferenceCents: items
      .filter((item) =>
        [AuditItemStatus.DIVERGENT, AuditItemStatus.MISSING_IN_A, AuditItemStatus.MISSING_IN_B].includes(item.status)
      )
      .reduce((total, item) => {
        const company = Math.abs(item.companyDifferenceCents ?? 0);
        const driver = Math.abs(item.driverDifferenceCents ?? 0);
        return total + Math.max(company, driver);
      }, 0)
  };
}
