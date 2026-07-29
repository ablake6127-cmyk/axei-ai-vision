import type { LucideIcon } from 'lucide-react';
export function MetricCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: LucideIcon }) {
  return <article className="rounded-xl border bg-white p-5 shadow-card"><div className="flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className="rounded-lg bg-brand-50 p-2 text-brand-600"><Icon size={17}/></span></div><p className="mt-5 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-1.5 text-xs text-slate-500">{detail}</p></article>;
}
