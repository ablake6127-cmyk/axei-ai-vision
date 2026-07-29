import Link from 'next/link';
import { AuthForm } from '@/components/auth/auth-form';

export default function LoginPage() {
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><section className="w-full max-w-sm rounded-2xl border bg-white p-8 shadow-card"><p className="text-sm font-semibold text-brand-500">AXEI AI VISION</p><h1 className="mt-3 text-2xl font-semibold tracking-tight">Welcome back</h1><p className="mt-2 text-sm text-slate-500">Sign in to your visibility workspace.</p><div className="mt-7"><AuthForm mode="login"/></div><p className="mt-6 text-center text-sm text-slate-500">New to Axei? <Link className="font-medium text-brand-600" href="/signup">Create an account</Link></p></section></main>;
}
