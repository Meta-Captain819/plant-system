'use client';

import { useActionState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { resetPassword, requestPasswordReset } from '@/app/actions/password-reset';
import Link from 'next/link';

const initialState = undefined;

function PasswordResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [resetState, resetFormAction, isResetPending] = useActionState(
    resetPassword.bind(null, token || ''),
    initialState
  );

  const [requestState, requestFormAction, isRequestPending] = useActionState(requestPasswordReset, initialState);

  useEffect(() => {
    if (resetState?.success) {
      // Redirect to login after 3 seconds
      const timer = setTimeout(() => {
        router.push('/login');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [resetState?.success, router]);

  useEffect(() => {
    if (requestState?.success) {
      // Clear form on success
      const form = document.querySelector('form') as HTMLFormElement;
      form?.reset();
    }
  }, [requestState?.success]);

  if (!token) {
    // Show forgot password form
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-md dark:bg-zinc-900">
          <div>
            <Link
              href="/login"
              className="inline-flex items-center text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to login
            </Link>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Reset your password
            </h2>
            <p className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
              Enter your email address and we&apos;ll send you a link to reset your password.
            </p>
          </div>

          <form action={requestFormAction} className="mt-8 space-y-6">
            {requestState?.success && (
              <div className="rounded-md bg-emerald-50 p-4 dark:bg-emerald-900/20">
                <div className="flex">
                  <div className="shrink-0">
                    <svg className="h-5 w-5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                      {requestState?.message}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {requestState?.message && !requestState.success && (
              <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
                <p className="text-sm text-red-800 dark:text-red-200">{requestState.message}</p>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Email address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                disabled={isRequestPending}
                className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
                placeholder="your.email@example.com"
              />
              {requestState?.errors?.email && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {requestState.errors.email[0]}
                </p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={isRequestPending}
                className="flex w-full justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {isRequestPending ? 'Sending...' : 'Send reset link'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-md dark:bg-zinc-900">
        <div>
          <h2 className="text-center text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Create new password
          </h2>
          <p className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Enter your new password below
          </p>
        </div>

        <form action={resetFormAction} className="mt-8 space-y-6">
          {resetState?.success && (
            <div className="rounded-md bg-emerald-50 p-4 dark:bg-emerald-900/20">
              <div className="flex">
                <div className="shrink-0">
                  <svg className="h-5 w-5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                    {resetState?.message}
                  </p>
                  <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                    Redirecting to login page...
                  </p>
                </div>
              </div>
            </div>
          )}

          {resetState?.message && !resetState.success && (
            <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
              <p className="text-sm text-red-800 dark:text-red-200">{resetState.message}</p>
            </div>
          )}

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              New Password *
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              disabled={isResetPending || resetState?.success}
              minLength={6}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
              placeholder="Enter new password"
            />
            {resetState?.errors?.password && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {resetState.errors.password[0]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Confirm New Password *
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              required
              disabled={isResetPending || resetState?.success}
              minLength={6}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
              placeholder="Confirm new password"
            />
            {resetState?.errors?.confirmPassword && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {resetState.errors.confirmPassword[0]}
              </p>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={isResetPending || resetState?.success}
              className="flex w-full justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isResetPending ? 'Resetting password...' : 'Reset password'}
            </button>
          </div>

          {!resetState?.success && (
            <div className="text-center">
              <Link
                href="/login"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Back to login
              </Link>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="text-zinc-900 dark:text-zinc-50">Loading...</div>
      </div>
    }>
      <PasswordResetForm />
    </Suspense>
  );
}
