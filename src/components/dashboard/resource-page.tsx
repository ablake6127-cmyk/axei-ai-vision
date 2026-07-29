import { Plus } from 'lucide-react';
import { EmptyPanel } from './empty-panel';

export function ResourcePage({ eyebrow, title, description, emptyTitle, emptyDescription, action }: { eyebrow: string; title: string; description: string; emptyTitle: string; emptyDescription: string; action: string }) {
  return <main className="flex-1 p-5 sm:p-8"><div className="mx-auto max-w-6xl"><div className="flex items-end justify-between gap-4"><div><p className="text-sm text-slate-500">{eyebrow}</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1><p className="mt-1 text-sm text-slate-500">{description}</p></div><button className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white"><Plus size={16}/>{action}</button></div><div className="mt-8"><EmptyPanel title={emptyTitle} description={emptyDescription} action={action} href="#"/></div></div></main>;
}
