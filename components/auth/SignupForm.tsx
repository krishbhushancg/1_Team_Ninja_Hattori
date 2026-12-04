'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  PulseIcon,
  StethoscopeIcon,
  UserPlusIcon,
} from '@/components/ui/Icons';
import type { StaffRole } from '@/components/auth/LoginForm';

type SignupFormProps = {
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
    namePlaceholder: string;
    emailPlaceholder: string;
    destination: '/doctor' | '/reception';
    loginHref: string;
    otherHref: string;
    otherLabel: string;
  }
> = {
  doctor: {
    label: 'Doctor',
    stationName: 'Doctor Station',
    title: 'Doctor Sign Up',
    subtitle: 'Create a doctor account to manage consultations and triage queue calls.',
    namePlaceholder: 'Dr. Ananya Sharma',
    emailPlaceholder: 'ananya@triageq.demo',
    destination: '/doctor',
    loginHref: '/doctor/login',
    otherHref: '/reception/signup',
    otherLabel: 'Reception sign up',
  },
  reception: {
    label: 'Receptionist',
    stationName: 'Reception Desk',
    title: 'Reception Sign Up',
    subtitle: 'Create a reception account to check in patients and log triage symptoms.',
    namePlaceholder: 'Priya Nair',
    emailPlaceholder: 'priya.desk@triageq.demo',
    destination: '/reception',
    loginHref: '/reception/login',
    otherHref: '/doctor/signup',
    otherLabel: 'Doctor sign up',
  },
};

export function SignupForm({ lockedRole, defaultRole = 'doctor' }: SignupFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<StaffRole>(lockedRole ?? defaultRole);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [createdUser, setCreatedUser] = useState<{
    name: string;
    email: string;
    role: StaffRole;
  } | null>(null);

  const role = lockedRole ?? selectedRole;
  const config = ROLE_CONFIG[role];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Enter your full name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid clinic email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      sessionStorage.setItem(
        'triageq_demo_user',
        JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          role,
          signedInAt: Date.now(),
        }),
      );
    } catch {
      // Ignore storage errors in restricted contexts.
    }

    setCreatedUser({ name: trimmedName, email: trimmedEmail, role });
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
          {lockedRole ? config.title : 'Create clinic account'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {lockedRole
            ? config.subtitle
            : 'Set up demo staff access for your one-doctor clinic.'}
        </p>

        {createdUser ? (
          <div className="mt-6 space-y-4">
            <div
              role="status"
              className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950"
            >
              <div className="flex items-center gap-2 font-bold text-teal-900">
                <CheckCircleIcon className="h-5 w-5 text-teal-700" />
                Account ready for {createdUser.name}
              </div>
              <p className="mt-1 text-xs text-teal-800">
                Signed up as{' '}
                <span className="font-semibold">
                  {ROLE_CONFIG[createdUser.role].label}
                </span>{' '}
                ({createdUser.email}).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link href={ROLE_CONFIG[createdUser.role].destination}>
                <Button className="w-full">
                  Open {createdUser.role === 'doctor' ? 'Doctor' : 'Reception'}
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/demo">
                <Button variant="secondary" className="w-full">
                  Command Center
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="signup-name"
                className="block text-sm font-semibold text-slate-800"
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder={config.namePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCE5E8] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-sm font-semibold text-slate-800"
              >
                Clinic email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder={config.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCE5E8] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#DCE5E8] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Confirm
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#DCE5E8] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
              >
                {error}
              </div>
            )}

            <Button type="submit" className="w-full">
              Create {lockedRole ? `${config.label.toLowerCase()} ` : ''}account
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </form>
        )}

        <div className="mt-5 flex flex-col gap-2 text-center text-sm text-slate-600">
          <p>
            Already have an account?{' '}
            <Link
              href={lockedRole ? config.loginHref : '/login'}
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              Sign in
            </Link>
          </p>
          {lockedRole && (
            <p className="text-xs text-slate-500">
              Setting up the other station?{' '}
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
