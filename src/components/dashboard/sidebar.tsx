import Link from 'next/link';
import { BarChart3, Building2, ChevronDown, ClipboardList, Crosshair, Settings, Users } from 'lucide-react';

const nav = [{ label: 'Overview', icon: BarChart3, href: '/dashboard' }, { label: 'Businesses', icon: Building2, href: '/dashboard/businesses' }, { label: 'Prompts', icon: ClipboardList, href: '/dashboard/prompts' }, { label: 'Competitors', icon: Users, href: '/dashboard/competitors' }];
export function Sidebar() {
  return <aside className="hidden w-64 shrink-0 flex-col border-r bg-white p-4 lg:flex"><Link href="/dashboard" className="flex items-center gap-2 px-2 py-3 text-lg font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500 text-white"><Crosshair size={17}/></span>Axei</Link><button className="mt-7 flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm font-medium">My workspace <ChevronDown size={15}/></button><nav className="mt-6 space-y-1">{nav.map(({label, icon: Icon, href}) => <Link key={label} href={href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-brand-50 hover:text-brand-600"><Icon size={17}/>{label}</Link>)}</nav><Link href="/dashboard/settings" className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"><Settings size={17}/>Settings</Link></aside>;
}
