'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowRightIcon, PulseIcon } from '@/components/ui/Icons';

type StaffRole = 'doctor' | 'reception';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<StaffRole>('doctor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid clinic email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      sessionStorage.setItem(
        'triageq_demo_user',
        JSON.stringify({ email: trimmedEmail, role, signedInAt: Date.now() }),
      );
    } catch {
      // Ignore storage errors in restricted contexts.
    }

    router.push(role === 'doctor' ? '/doctor' : '/reception');
  }

  return (
    <main className="flex min-h-[calc(100vh-120px)] items-center justify-center bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 lg:px-8">
      <Card className="animate-tq-enter w-full max-w-md">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
            <PulseIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Triage<span className="text-teal-700">Q</span>
          </span>
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
          Sign in to your station
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Access the clinic queue, doctor console, or reception desk.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Station Role
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'doctor', label: 'Doctor' },
                  { id: 'reception', label: 'Receptionist' },
                ] as const
              ).map((option) => {
                const active = role === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setRole(option.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-teal-200 bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-200'
                        : 'border-[#DCE5E8] bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-semibold text-slate-800"
            >
              Clinic email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="dr.sharma@triageq.demo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DCE5E8] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-slate-800"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DCE5E8] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Signing in...' : 'Sign in'}
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-5 rounded-xl border border-[#DCE5E8] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-slate-600">
          Demo mode: enter any email and 6+ character password to continue to{' '}
          <span className="font-semibold text-slate-800">
            {role === 'doctor' ? 'Doctor Station' : 'Reception'}
          </span>
          .
        </div>

        <p className="mt-5 text-center text-sm text-slate-600">
          New to TriageQ?{' '}
          <Link
            href="/signup"
            className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </Card>
    </main>
  );
}
