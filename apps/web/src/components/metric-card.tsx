import React from "react";
import { LucideIcon } from "lucide-react";
import { Card } from "./ui/card";

export function MetricCard({ label, value, delta, icon: Icon, tone = "blue" }: { label: string; value: string; delta: string; icon: LucideIcon; tone?: "blue" | "red" | "green" }) {
  const color = tone === "green" ? "text-emerald-600 bg-emerald-50" : tone === "red" ? "text-rose-600 bg-rose-50" : "text-brand-600 bg-brand-50";
  return (
    <Card className="flex min-h-[118px] items-center justify-between p-5">
      <div className="flex items-center gap-4">
        <div className={`flex h-14 w-14 items-center justify-center rounded-[14px] ${color}`}>
          <Icon size={26} />
        </div>
        <div>
          <div className="text-sm font-semibold text-muted">{label}</div>
          <div className="mt-1 text-2xl font-black text-ink">{value}</div>
          <div className={tone === "red" ? "text-xs font-semibold text-rose-600" : "text-xs font-semibold text-emerald-600"}>{delta}</div>
        </div>
      </div>
      <svg className="sparkline" viewBox="0 0 120 48" fill="none">
        <path d="M2 34 C18 18 24 36 36 30 C52 20 53 7 66 25 C80 44 88 12 102 18 C110 21 114 18 118 15" stroke={tone === "red" ? "#fb4d5f" : tone === "green" ? "#2bbf88" : "#3653ff"} strokeWidth="3" fill="none" />
      </svg>
    </Card>
  );
}
