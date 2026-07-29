import Link from 'next/link';
import { AuthForm } from '@/components/auth/auth-form';

export default function SignupPage() {
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><section className="w-full max-w-sm rounded-2xl border bg-white p-8 shadow-card"><p className="text-sm font-semibold text-brand-500">AXEI AI VISION</p><h1 className="mt-3 text-2xl font-semibold tracking-tight">Start seeing your AI visibility</h1><p className="mt-2 text-sm text-slate-500">Create your workspace to begin monitoring.</p><div className="mt-7"><AuthForm mode="signup"/></div><p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link className="font-medium text-brand-600" href="/login">Sign in</Link></p></section></main>;
}
