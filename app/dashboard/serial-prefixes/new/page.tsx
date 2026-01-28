'use client';

import { useActionState } from 'react';
import { createSerialPrefix, type SerialPrefixFormState } from '@/app/actions/serial-prefixes';
import Link from 'next/link';

export default function NewSerialPrefixPage() {
  const [state, action, pending] = useActionState<SerialPrefixFormState, FormData>(
    createSerialPrefix,
    undefined as unknown as SerialPrefixFormState
  );

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto w-full max-w-2xl space-y-8">
        <div>
          <Link
            href="/dashboard/serial-prefixes"
            className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← Back to Serial Prefixes
          </Link>
          <h1 className="mt-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Create Serial Prefix
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Create a prefix for generating sequential serial numbers (e.g., AD12 → AD12-00001)
          </p>
        </div>

        <form action={action} className="space-y-6">
          <div>
            <label
              htmlFor="prefix"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Prefix
            </label>
            <input
              id="prefix"
              name="prefix"
              type="text"
              required
              placeholder="e.g., AD12, PALM, TREE"
              className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 font-mono uppercase text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Only letters and numbers allowed. Will be converted to uppercase.
            </p>
            {state?.errors?.prefix && (
              <p className="mt-1 text-sm text-red-600">{state.errors.prefix[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Description (optional)
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="e.g., Palm trees in Zone A"
              className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.description && (
              <p className="mt-1 text-sm text-red-600">
                {state.errors.description[0]}
              </p>
            )}
          </div>

          {state?.message && (
            <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
              <p className="text-sm text-red-800 dark:text-red-400">
                {state.message}
              </p>
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={pending}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {pending ? 'Creating...' : 'Create Prefix'}
            </button>
            <Link
              href="/dashboard/serial-prefixes"
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
