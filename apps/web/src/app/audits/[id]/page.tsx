"use client";

import { use, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { api, downloadUrl, getToken } from "@/lib/api";
import { centsToMoneyBR } from "@fretevision/shared";

type Audit = {
  id: string;
  title: string;
  status: string;
  toleranceCents: number;
  totalItems: number;
  okItems: number;
  okRoundingItems: number;
  divergentItems: number;
  missingInAItems: number;
  missingInBItems: number;
  totalDifferenceCents: number;
  failedReason?: string | null;
};
type Item = {
  id: string;
  cte: string;
  status: string;
  companyAValueCents: number | null;
  companyBValueCents: number | null;
  companyDifferenceCents: number | null;
  driverAValueCents: number | null;
  driverBValueCents: number | null;
  driverDifferenceCents: number | null;
  notes?: string | null;
};

export default function AuditDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const [auditData, itemData] = await Promise.all([
      api<Audit>(`/audits/${id}`),
      api<Item[]>(`/audits/${id}/items${status || search ? `?${new URLSearchParams({ ...(status ? { status } : {}), ...(search ? { search } : {}) })}` : ""}`)
    ]);
    setAudit(auditData);
    setItems(itemData);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, [id, status]);

  const visible = useMemo(() => items.filter((item) => item.cte.includes(search)), [items, search]);

  async function reprocess() {
    setLoading(true);
    await api(`/audits/${id}/reprocess`, { method: "POST" }).finally(() => setLoading(false));
    await load();
  }

  async function download(path: string) {
    const response = await fetch(downloadUrl(path), { headers: { Authorization: `Bearer ${getToken()}` } });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = path.endsWith("pdf") ? "auditoria.pdf" : "auditoria.xlsx";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell>
      <Card className="p-6">
        <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="mb-2">{audit ? <Badge value={audit.status} /> : null}</div>
            <h1 className="text-2xl font-black text-ink">{audit?.title ?? "Auditoria"}</h1>
            <p className="mt-1 text-sm text-muted">Tolerancia usada: {centsToMoneyBR(audit?.toleranceCents ?? 50)}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={reprocess} disabled={loading}><RefreshCw size={16} /> Reprocessar</Button>
            <Button variant="secondary" onClick={() => download(`/audits/${id}/export/xlsx`)}><Download size={16} /> Excel</Button>
            <Button variant="secondary" onClick={() => download(`/audits/${id}/export/pdf`)}><Download size={16} /> PDF</Button>
          </div>
        </div>

        {audit?.failedReason ? <div className="mb-5 rounded-[12px] bg-rose-50 p-4 text-sm text-rose-700">{audit.failedReason}</div> : null}
        <div className="mb-6 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
          {[
            ["Total", audit?.totalItems ?? 0],
            ["OK", audit?.okItems ?? 0],
            ["OK arred.", audit?.okRoundingItems ?? 0],
            ["Divergentes", audit?.divergentItems ?? 0],
            ["Faltantes A", audit?.missingInAItems ?? 0],
            ["Faltantes B", audit?.missingInBItems ?? 0]
          ].map(([label, value]) => (
            <div key={label} className="rounded-[14px] border border-line bg-slate-50 p-4">
              <div className="text-xs font-semibold text-muted">{label}</div>
              <div className="mt-1 text-2xl font-black text-ink">{value}</div>
            </div>
          ))}
        </div>

        <div className="mb-4 grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-muted" size={18} />
            <Input className="pl-10" placeholder="Buscar por CTE" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Todos os status</option>
            <option value="OK">OK</option>
            <option value="OK_ROUNDING">OK arredondamento</option>
            <option value="DIVERGENT">Divergente</option>
            <option value="MISSING_IN_A">Faltante no A</option>
            <option value="MISSING_IN_B">Faltante no B</option>
          </Select>
        </div>

        <div className="overflow-auto rounded-[14px] border border-line">
          <table className="min-w-[980px] w-full border-collapse text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-muted">
              <tr>
                <th className="p-3">CTE</th>
                <th className="p-3">Status</th>
                <th className="p-3">Empresa A</th>
                <th className="p-3">Empresa B</th>
                <th className="p-3">Dif. Empresa</th>
                <th className="p-3">Motorista A</th>
                <th className="p-3">Motorista B</th>
                <th className="p-3">Dif. Motorista</th>
                <th className="p-3">Obs.</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id} className="border-t border-line hover:bg-slate-50">
                  <td className="p-3 font-bold">{item.cte}</td>
                  <td className="p-3"><Badge value={item.status} /></td>
                  <td className="p-3">{centsToMoneyBR(item.companyAValueCents)}</td>
                  <td className="p-3">{centsToMoneyBR(item.companyBValueCents)}</td>
                  <td className="p-3 font-semibold">{centsToMoneyBR(item.companyDifferenceCents)}</td>
                  <td className="p-3">{centsToMoneyBR(item.driverAValueCents)}</td>
                  <td className="p-3">{centsToMoneyBR(item.driverBValueCents)}</td>
                  <td className="p-3 font-semibold">{centsToMoneyBR(item.driverDifferenceCents)}</td>
                  <td className="p-3 text-muted">{item.notes ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
