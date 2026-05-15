"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

type Company = { id: string; name: string; document?: string | null; code?: string | null };

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [name, setName] = useState("");
  const [document, setDocument] = useState("");

  async function load() {
    setCompanies(await api<Company[]>("/companies"));
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    await api("/companies", { method: "POST", body: JSON.stringify({ name, document }) });
    setName("");
    setDocument("");
    await load();
  }

  return (
    <AppShell>
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <Card className="p-6">
          <h1 className="text-2xl font-black text-ink">Empresas</h1>
          <p className="mt-1 text-sm text-muted">Cadastre clientes mantendo isolamento por tenant.</p>
          <form className="mt-6 space-y-4" onSubmit={create}>
            <Input placeholder="Nome da empresa" value={name} onChange={(event) => setName(event.target.value)} />
            <Input placeholder="Documento" value={document} onChange={(event) => setDocument(event.target.value)} />
            <Button className="w-full">Criar empresa</Button>
          </form>
        </Card>
        <Card className="p-6">
          <div className="space-y-3">
            {companies.map((company) => (
              <div key={company.id} className="flex items-center justify-between rounded-[12px] border border-line p-4">
                <div>
                  <div className="font-black text-ink">{company.name}</div>
                  <div className="text-sm text-muted">{company.document ?? "Documento nao informado"}</div>
                </div>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">{company.code ?? "CLIENTE"}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
