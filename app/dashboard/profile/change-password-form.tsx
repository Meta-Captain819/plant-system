'use client';

import { useActionState, useEffect } from 'react';
import { changeOwnPassword } from '@/app/actions/users';

const initialState = undefined;

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changeOwnPassword, initialState);

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        // Reset form after success
        const form = document.querySelector('form') as HTMLFormElement;
        form?.reset();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [state?.success]);

  return (
    <form action={formAction} className="space-y-4">
      {state?.success && (
        <div className="rounded-md bg-emerald-50 p-4 dark:bg-emerald-900/20">
          <div className="flex">
            <div className="shrink-0">
              <svg className="h-5 w-5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                {state?.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {state?.message && !state.success && (
        <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
          <p className="text-sm text-red-800 dark:text-red-200">{state.message}</p>
        </div>
      )}

      <div>
        <label htmlFor="currentPassword" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Current Password *
        </label>
        <input
          type="password"
          id="currentPassword"
          name="currentPassword"
          required
          disabled={isPending}
          className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
        />
        {state?.errors?.currentPassword && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {state.errors.currentPassword[0]}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="newPassword" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          New Password *
        </label>
        <input
          type="password"
          id="newPassword"
          name="newPassword"
          required
          disabled={isPending}
          minLength={6}
          className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
        />
        {state?.errors?.newPassword && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {state.errors.newPassword[0]}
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
          disabled={isPending}
          minLength={6}
          className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
        />
        {state?.errors?.confirmPassword && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {state.errors.confirmPassword[0]}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 dark:focus:ring-offset-zinc-900"
        >
          {isPending ? 'Changing Password...' : 'Change Password'}
        </button>
      </div>
    </form>
  );
}
