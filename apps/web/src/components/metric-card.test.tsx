import React from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { FileText } from "lucide-react";
import { MetricCard } from "./metric-card";

describe("MetricCard", () => {
  it("renders dashboard metric text", () => {
    const html = renderToStaticMarkup(<MetricCard label="Auditorias" value="12" delta="+20%" icon={FileText} />);
    expect(html).toContain("Auditorias");
    expect(html).toContain("12");
  });
});
