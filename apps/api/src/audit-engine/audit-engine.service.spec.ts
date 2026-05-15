import { describe, expect, it } from "vitest";
import { compareAuditRecords } from "@fretevision/shared";

describe("audit engine contracts", () => {
  it("keeps cent-based differences compatible with legacy rule A - B", () => {
    const result = compareAuditRecords(
      [{ cte: "1752", companyValueCents: 2391900, driverValueCents: 2483965 }],
      [{ cte: "1752", companyValueCents: 2391900, driverValueCents: 2483988 }],
      50
    );
    expect(result.items[0]?.companyDifferenceCents).toBe(0);
    expect(result.items[0]?.driverDifferenceCents).toBe(-23);
    expect(result.summary.okRoundingItems).toBe(1);
  });
});
