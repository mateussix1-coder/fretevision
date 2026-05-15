import { AppShell } from "@/components/shell";
import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <AppShell>
      <Card className="p-6">
        <h1 className="text-2xl font-black text-ink">Configuracoes</h1>
        <p className="mt-1 text-sm text-muted">Padroes de auditoria, seguranca, tenant e LGPD.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Tolerancia padrao", "R$ 0,50"],
            ["Motor ativo", "legacy-python"],
            ["Retencao de arquivos", "Storage local"]
          ].map(([label, value]) => (
            <div key={label} className="rounded-[14px] border border-line bg-slate-50 p-5">
              <div className="text-xs font-semibold text-muted">{label}</div>
              <div className="mt-2 text-xl font-black text-ink">{value}</div>
            </div>
          ))}
        </div>
      </Card>
    </AppShell>
  );
}
