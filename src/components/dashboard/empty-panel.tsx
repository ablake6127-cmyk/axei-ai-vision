import { Sparkles } from 'lucide-react';
import Link from 'next/link';
export function EmptyPanel({ title, description, action, href }: { title: string; description: string; action: string; href: string }) {
  return <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed bg-white p-6 text-center"><span className="rounded-full bg-brand-50 p-3 text-brand-600"><Sparkles size={20}/></span><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p><Link href={href} className="mt-4 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white">{action}</Link></div>;
}
