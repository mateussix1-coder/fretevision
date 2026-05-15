import { describe, expect, it } from "vitest";
import { classifyAuditItem, compareAuditRecords, moneyToCents, normalizeCte, AuditItemStatus } from "./index";

describe("shared audit rules", () => {
  it("normalizes CTE values as strings", () => {
    expect(normalizeCte("001752")).toBe("1752");
    expect(normalizeCte("abc")).toBeNull();
  });

  it("converts Brazilian money without float arithmetic", () => {
    expect(moneyToCents("23.919,00")).toBe(2391900);
    expect(moneyToCents("-94.389,70")).toBe(-9438970);
  });

  it("classifies exact, rounding, divergent and missing items", () => {
    expect(classifyAuditItem(true, true, 0, 0, 50)).toBe(AuditItemStatus.OK);
    expect(classifyAuditItem(true, true, 23, -50, 50)).toBe(AuditItemStatus.OK_ROUNDING);
    expect(classifyAuditItem(true, true, 51, 0, 50)).toBe(AuditItemStatus.DIVERGENT);
    expect(classifyAuditItem(true, false, 100, 100, 50)).toBe(AuditItemStatus.MISSING_IN_B);
    expect(classifyAuditItem(false, true, -100, -100, 50)).toBe(AuditItemStatus.MISSING_IN_A);
  });

  it("compares records by CTE", () => {
    const result = compareAuditRecords(
      [{ cte: "1752", companyValueCents: 2391900, driverValueCents: 2483965 }],
      [{ cte: "1752", companyValueCents: 2391900, driverValueCents: 2483988 }],
      50
    );
    expect(result.summary.totalItems).toBe(1);
    expect(result.summary.okRoundingItems).toBe(1);
    expect(result.items[0]?.driverDifferenceCents).toBe(-23);
  });
});
