"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle, Clock, DollarSign, FileText } from "lucide-react";
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/shell";
import { MetricCard } from "@/components/metric-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { centsToMoneyBR } from "@fretevision/shared";

type Audit = {
  id: string;
  title: string;
  status: string;
  totalItems: number;
  okItems: number;
  okRoundingItems: number;
  divergentItems: number;
  missingInAItems: number;
  missingInBItems: number;
  totalDifferenceCents: number;
  createdAt: string;
};

export default function DashboardPage() {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Audit[]>("/audits").then(setAudits).catch((err) => setError(err.message));
  }, []);

  const metrics = useMemo(() => {
    const totalItems = audits.reduce((sum, audit) => sum + audit.totalItems, 0);
    const divergent = audits.reduce((sum, audit) => sum + audit.divergentItems, 0);
    const ok = audits.reduce((sum, audit) => sum + audit.okItems + audit.okRoundingItems, 0);
    const impact = audits.reduce((sum, audit) => sum + audit.totalDifferenceCents, 0);
    return { totalItems, divergent, ok, impact };
  }, [audits]);

  const chartData = [
    { name: "OK", value: metrics.ok, fill: "#2bbf88" },
    { name: "Divergentes", value: metrics.divergent, fill: "#fb4d5f" },
    { name: "Faltantes", value: audits.reduce((sum, audit) => sum + audit.missingInAItems + audit.missingInBItems, 0), fill: "#f5a524" }
  ];

  return (
    <AppShell>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Auditorias" value={String(audits.length)} delta="+20% vs ontem" icon={FileText} />
            <MetricCard label="Divergencias" value={String(metrics.divergent)} delta="+12% vs ontem" icon={AlertTriangle} tone="red" />
            <MetricCard label="Impacto mapeado" value={centsToMoneyBR(metrics.impact)} delta="+18% vs ontem" icon={DollarSign} tone="green" />
            <MetricCard label="Registros" value={String(metrics.totalItems)} delta="-8% vs ontem" icon={Clock} />
          </div>

          <Card className="p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-black text-ink">Visao geral</h1>
                <p className="mt-1 text-sm text-muted">Acompanhe auditorias, divergencias e impacto financeiro consolidado.</p>
              </div>
              <Link href="/audits/new"><Button>Nova Auditoria</Button></Link>
            </div>
            {error ? <div className="rounded-[12px] bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="h-[300px] rounded-[14px] border border-line p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie dataKey="value" data={chartData} innerRadius={70} outerRadius={110} paddingAngle={4} />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {audits.slice(0, 6).map((audit) => (
                  <Link key={audit.id} href={`/audits/${audit.id}`} className="flex items-center justify-between rounded-[12px] border border-line p-4 transition hover:bg-slate-50">
                    <div>
                      <div className="font800 text-ink">{audit.title}</div>
                      <div className="text-xs text-muted">{new Date(audit.createdAt).toLocaleString("pt-BR")}</div>
                    </div>
                    <Badge value={audit.status} />
                  </Link>
                ))}
                {audits.length === 0 ? <div className="rounded-[12px] border border-dashed border-line p-6 text-sm text-muted">Nenhuma auditoria processada ainda.</div> : null}
              </div>
            </div>
          </Card>
        </section>

        <aside className="space-y-6">
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-black text-ink">Insights automaticos</h2>
              <CheckCircle size={18} className="text-brand-600" />
            </div>
            {["Comparar valores e identificar divergencias", "Detectar cobrancas indevidas", "Validar regras aplicadas", "Gerar relatorio detalhado", "Calcular economia potencial"].map((text) => (
              <div key={text} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">✓</span>
                <span className="text-sm text-muted">{text}</span>
              </div>
            ))}
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}
