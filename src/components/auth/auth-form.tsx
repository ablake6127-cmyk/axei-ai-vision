'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isSignup = mode === 'signup';
  async function submit(formData: FormData) {
    setLoading(true); setError(undefined);
    const email = String(formData.get('email')); const password = String(formData.get('password'));
    const supabase = createClient();
    const { error: authError } = isSignup
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: String(formData.get('name')) } } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (authError) { setError(authError.message); setLoading(false); return; }
    if (isSignup) { setError('Check your email to confirm your account, then sign in.'); setLoading(false); return; }
    router.push('/dashboard'); router.refresh();
  }
  return <form action={submit} className="space-y-4">
    {isSignup && <label className="block text-sm font-medium">Full name<input required name="name" className="mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 outline-none ring-brand-500 focus:ring-2" placeholder="Alex Morgan" /></label>}
    <label className="block text-sm font-medium">Work email<input required type="email" name="email" className="mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 outline-none ring-brand-500 focus:ring-2" placeholder="you@company.com" /></label>
    <label className="block text-sm font-medium">Password<input required minLength={8} type="password" name="password" className="mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 outline-none ring-brand-500 focus:ring-2" placeholder="At least 8 characters" /></label>
    {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    <button disabled={loading} className="w-full rounded-lg bg-brand-500 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60">{loading ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}</button>
  </form>;
}
