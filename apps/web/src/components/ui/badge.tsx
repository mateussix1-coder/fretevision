import { cn } from "@/lib/utils";

const colors: Record<string, string> = {
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PROCESSING: "bg-amber-50 text-amber-700 border-amber-200",
  FAILED: "bg-rose-50 text-rose-700 border-rose-200",
  DRAFT: "bg-slate-50 text-slate-700 border-slate-200",
  OK: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OK_ROUNDING: "bg-blue-50 text-blue-700 border-blue-200",
  DIVERGENT: "bg-rose-50 text-rose-700 border-rose-200",
  MISSING_IN_A: "bg-amber-50 text-amber-700 border-amber-200",
  MISSING_IN_B: "bg-orange-50 text-orange-700 border-orange-200"
};

export function Badge({ value, className }: { value: string; className?: string }) {
  return <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold", colors[value] ?? colors.DRAFT, className)}>{value}</span>;
}
