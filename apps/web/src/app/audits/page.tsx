"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { centsToMoneyBR } from "@fretevision/shared";

type Audit = { id: string; title: string; status: string; totalItems: number; divergentItems: number; totalDifferenceCents: number; createdAt: string };

export default function AuditsPage() {
  const [audits, setAudits] = useState<Audit[]>([]);

  useEffect(() => {
    api<Audit[]>("/audits").then(setAudits).catch(() => setAudits([]));
  }, []);

  return (
    <AppShell>
      <Card className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-ink">Auditorias</h1>
            <p className="mt-1 text-sm text-muted">Historico operacional com acesso aos detalhes e exportacoes.</p>
          </div>
          <Link href="/audits/new"><Button>Nova Auditoria</Button></Link>
        </div>
        <div className="overflow-hidden rounded-[14px] border border-line">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-muted">
              <tr>
                <th className="p-4">Auditoria</th>
                <th className="p-4">Status</th>
                <th className="p-4">Registros</th>
                <th className="p-4">Divergencias</th>
                <th className="p-4">Impacto</th>
              </tr>
            </thead>
            <tbody>
              {audits.map((audit) => (
                <tr key={audit.id} className="border-t border-line hover:bg-slate-50">
                  <td className="p-4 font-semibold"><Link href={`/audits/${audit.id}`}>{audit.title}</Link></td>
                  <td className="p-4"><Badge value={audit.status} /></td>
                  <td className="p-4">{audit.totalItems}</td>
                  <td className="p-4">{audit.divergentItems}</td>
                  <td className="p-4">{centsToMoneyBR(audit.totalDifferenceCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
