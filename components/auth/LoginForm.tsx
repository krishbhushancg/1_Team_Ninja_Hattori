'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowRightIcon, PulseIcon, StethoscopeIcon, UserPlusIcon } from '@/components/ui/Icons';

export type StaffRole = 'doctor' | 'reception';

type LoginFormProps = {
  lockedRole?: StaffRole;
  defaultRole?: StaffRole;
};

const ROLE_CONFIG: Record<
  StaffRole,
  {
    label: string;
    stationName: string;
    title: string;
    subtitle: string;
    emailPlaceholder: string;
    destination: '/doctor' | '/reception';
    signupHref: string;
    otherHref: string;
    otherLabel: string;
  }
> = {
  doctor: {
    label: 'Doctor',
    stationName: 'Doctor Station',
    title: 'Doctor Sign In',
    subtitle: 'Access the consultation console, call next patient, and review triage priority.',
    emailPlaceholder: 'dr.sharma@triageq.demo',
    destination: '/doctor',
    signupHref: '/doctor/signup',
    otherHref: '/reception/login',
    otherLabel: 'Reception login',
  },
  reception: {
    label: 'Receptionist',
    stationName: 'Reception Desk',
    title: 'Reception Sign In',
    subtitle: 'Check in walk-in patients, record symptoms, and assign triage urgency.',
    emailPlaceholder: 'desk@triageq.demo',
    destination: '/reception',
    signupHref: '/reception/signup',
    otherHref: '/doctor/login',
    otherLabel: 'Doctor login',
  },
};

export function LoginForm({ lockedRole, defaultRole = 'doctor' }: LoginFormProps) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<StaffRole>(lockedRole ?? defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const role = lockedRole ?? selectedRole;
  const config = ROLE_CONFIG[role];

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

    router.push(config.destination);
  }

  return (
    <main className="flex min-h-[calc(100vh-120px)] items-center justify-center bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 lg:px-8">
      <Card className="animate-tq-enter w-full max-w-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
              {lockedRole === 'doctor' ? (
                <StethoscopeIcon className="h-5 w-5" />
              ) : lockedRole === 'reception' ? (
                <UserPlusIcon className="h-5 w-5" />
              ) : (
                <PulseIcon className="h-5 w-5" />
              )}
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Triage<span className="text-teal-700">Q</span>
            </span>
          </div>

          {lockedRole && (
            <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              {config.stationName}
            </span>
          )}
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
          {lockedRole ? config.title : 'Sign in to your station'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {lockedRole
            ? config.subtitle
            : 'Access the clinic queue, doctor console, or reception desk.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {!lockedRole && (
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
                      onClick={() => setSelectedRole(option.id)}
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
          )}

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
              placeholder={config.emailPlaceholder}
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
            {submitting ? 'Signing in...' : `Sign in to ${config.stationName}`}
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-5 rounded-xl border border-[#DCE5E8] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-slate-600">
          Demo mode: enter any email and 6+ character password to continue to{' '}
          <span className="font-semibold text-slate-800">{config.stationName}</span>.
        </div>

        <div className="mt-5 flex flex-col gap-2 text-center text-sm text-slate-600">
          <p>
            New to TriageQ?{' '}
            <Link
              href={lockedRole ? config.signupHref : '/signup'}
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              Create {lockedRole ? `${config.label.toLowerCase()} ` : 'an '}account
            </Link>
          </p>
          {lockedRole && (
            <p className="text-xs text-slate-500">
              Wrong station?{' '}
              <Link
                href={config.otherHref}
                className="font-semibold text-slate-700 hover:text-teal-700 hover:underline"
              >
                Switch to {config.otherLabel}
              </Link>
            </p>
          )}
        </div>
      </Card>
    </main>
  );
}
