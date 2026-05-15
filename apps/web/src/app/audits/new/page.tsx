"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeftRight, FileUp, RefreshCw, Rocket, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { api, uploadFile } from "@/lib/api";

type Company = { id: string; name: string };
type Audit = { id: string; title: string; status: string };

function UploadPanel({ title, description, file, onFile }: { title: string; description: string; file: File | null; onFile: (file: File) => void }) {
  return (
    <div className="rounded-[16px] border border-line bg-white p-8 shadow-soft">
      <div className="mb-5 flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-brand-50 text-brand-600">
          <FileUp size={26} />
        </div>
        <h3 className="mt-5 text-lg font-black text-ink">{title}</h3>
        <p className="mt-2 text-sm text-muted">{description}</p>
      </div>
      <label className="flex min-h-[86px] cursor-pointer flex-col items-center justify-center rounded-[14px] border border-dashed border-blue-200 bg-white text-center transition hover:bg-brand-50">
        <input className="sr-only" type="file" accept="application/pdf,.pdf" onChange={(event) => event.target.files?.[0] && onFile(event.target.files[0])} />
        <span className="text-sm font-semibold text-ink">{file ? file.name : "Arraste e solte o arquivo aqui"}</span>
        <span className="mt-1 text-sm text-brand-600">ou clique para selecionar</span>
      </label>
      <div className="mt-4 flex justify-center gap-5 text-xs text-muted">
        <span>Formatos aceitos: PDF</span>
        <span>Tamanho maximo: 50MB</span>
      </div>
    </div>
  );
}

export default function NewAuditPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [title, setTitle] = useState(`Auditoria ${new Date().toLocaleDateString("pt-BR")}`);
  const [toleranceCents, setToleranceCents] = useState(50);
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Company[]>("/companies").then((data) => {
      setCompanies(data);
      if (data[0]) setCompanyId(data[0].id);
    }).catch((err) => setError(err.message));
  }, []);

  async function start() {
    if (!fileA || !fileB) {
      setError("Envie os dois relatorios antes de iniciar.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const audit = await api<Audit>("/audits", {
        method: "POST",
        body: JSON.stringify({ title, companyId: companyId || undefined, toleranceCents })
      });
      await uploadFile(`/audits/${audit.id}/files?kind=REPORT_A`, fileA);
      await uploadFile(`/audits/${audit.id}/files?kind=REPORT_B`, fileB);
      await api(`/audits/${audit.id}/process`, { method: "POST" });
      router.push(`/audits/${audit.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao processar auditoria.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <Card className="p-6">
        <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-gradient-to-br from-brand-600 to-brand-700 text-white">
              <Rocket size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-ink">Nova Auditoria</h1>
              <p className="mt-1 text-sm text-muted">Configure a tolerancia e envie os dois relatorios do mesmo periodo.</p>
            </div>
          </div>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            <RefreshCw size={16} /> Limpar formulario
          </Button>
        </div>

        <div className="mb-7 grid gap-4 lg:grid-cols-[1.2fr_1fr_220px]">
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Titulo da auditoria" />
          <Select value={companyId} onChange={(event) => setCompanyId(event.target.value)}>
            <option value="">Sem empresa</option>
            {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </Select>
          <Select value={toleranceCents} onChange={(event) => setToleranceCents(Number(event.target.value))}>
            <option value={0}>R$ 0,00</option>
            <option value={30}>R$ 0,30</option>
            <option value={50}>R$ 0,50</option>
            <option value={100}>R$ 1,00</option>
          </Select>
        </div>

        <div className="grid items-center gap-6 xl:grid-cols-[1fr_56px_1fr]">
          <UploadPanel title="Sistema A (Relatorio DL)" description="Upload do relatorio principal da empresa." file={fileA} onFile={setFileA} />
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white text-muted shadow-soft">
            <ArrowLeftRight size={20} />
          </div>
          <UploadPanel title="Sistema B (Relatorio Carreteiro)" description="Upload do relatorio de conferencia." file={fileB} onFile={setFileB} />
        </div>

        {error ? <div className="mt-6 rounded-[12px] bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        <div className="mt-8 flex flex-col items-center gap-4">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Button className="h-[68px] min-w-[420px] text-base" onClick={start} disabled={loading}>
              <Rocket size={20} /> {loading ? "Processando auditoria..." : "Iniciar Auditoria"}
            </Button>
          </motion.div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <ShieldCheck size={15} /> Seus dados estao seguros e criptografados.
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
