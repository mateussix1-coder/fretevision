"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Building2, ChevronDown, FileBarChart, Gauge, Headphones, Home, LogOut, Plus, Search, Settings, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/api";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/audits/new", label: "Nova Auditoria", icon: Plus },
  { href: "/dashboard", label: "Visao geral", icon: Home },
  { href: "/audits", label: "Auditorias", icon: FileBarChart },
  { href: "/companies", label: "Empresas", icon: Building2 },
  { href: "/settings", label: "Configuracoes", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const session = getSession();

  return (
    <div className="premium-grid min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[280px] border-r border-line bg-white/92 px-4 py-7 backdrop-blur lg:block">
        <Link href="/dashboard" className="mb-9 flex items-center gap-3 px-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white">
            <Gauge size={22} />
          </div>
          <div>
            <div className="text-xl font-black tracking-wide text-ink">FRETE<span className="text-brand-600">VISION</span></div>
            <div className="text-xs font-medium text-muted">Visao que move resultados</div>
          </div>
        </Link>

        <nav className="space-y-2">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-12 items-center gap-3 rounded-[12px] px-5 text-sm font700 text-slate-600 transition hover:bg-brand-50 hover:text-brand-600",
                  active && "bg-brand-50 text-brand-600"
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-7 left-6 right-6 rounded-[16px] border border-indigo-100 bg-gradient-to-br from-white to-indigo-50 p-5">
          <ShieldCheck className="mb-3 text-brand-600" size={22} />
          <div className="text-sm font800 text-ink">Plano Empresarial</div>
          <p className="mt-2 text-xs leading-5 text-muted">Recursos avancados para auditoria multiempresa e historico completo.</p>
        </div>
      </aside>

      <main className="lg:pl-[280px]">
        <header className="sticky top-0 z-10 flex h-[90px] items-center justify-between border-b border-line bg-white/80 px-6 backdrop-blur lg:px-10">
          <div className="hidden h-12 w-full max-w-[560px] items-center gap-3 rounded-[14px] border border-line bg-white px-5 shadow-soft md:flex">
            <Search size={18} className="text-muted" />
            <span className="text-sm text-slate-400">Buscar auditorias, relatorios, clientes...</span>
            <kbd className="ml-auto rounded border border-line px-2 py-1 text-xs text-muted">Ctrl K</kbd>
          </div>
          <div className="ml-auto flex items-center gap-5">
            <button className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100" aria-label="Notificacoes">
              <Bell size={22} />
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">3</span>
            </button>
            <div className="hidden items-center gap-2 rounded-[12px] border border-line bg-white px-4 py-3 text-sm font-semibold md:flex">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Online
            </div>
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-amber-200 to-slate-700" />
              <div className="hidden md:block">
                <div className="text-sm font800 text-ink">{session?.user.name ?? "Mateus Santos"}</div>
                <div className="text-xs text-muted">{session?.role ?? "Administrador"}</div>
              </div>
              <ChevronDown size={18} className="text-muted" />
            </div>
            <button
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              onClick={() => {
                localStorage.clear();
                window.location.href = "/login";
              }}
              aria-label="Sair"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <div className="px-5 py-7 lg:px-10">{children}</div>
      </main>
    </div>
  );
}

export function SupportCard() {
  return (
    <div className="mt-6 rounded-[16px] border border-line bg-white p-5 text-sm text-muted">
      <Headphones size={18} className="mb-2 text-brand-600" />
      Suporte pronto para acompanhar operacoes de auditoria em escala.
    </div>
  );
}
