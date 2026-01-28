'use client';

import { useActionState } from 'react';
import { updateSerialPrefix, type SerialPrefixFormState } from '@/app/actions/serial-prefixes';
import type { SerialPrefix } from '@/generated/prisma/client';
import Link from 'next/link';

type Props = {
  serialPrefix: SerialPrefix;
};

export function EditSerialPrefixForm({ serialPrefix }: Props) {
  const updateSerialPrefixWithId = updateSerialPrefix.bind(null, serialPrefix.id);
  const [state, action, pending] = useActionState<SerialPrefixFormState, FormData>(
    updateSerialPrefixWithId,
    undefined as unknown as SerialPrefixFormState
  );

  return (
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
          defaultValue={serialPrefix.prefix}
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
          defaultValue={serialPrefix.description || ''}
          className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
        />
        {state?.errors?.description && (
          <p className="mt-1 text-sm text-red-600">
            {state.errors.description[0]}
          </p>
        )}
      </div>

      <div className="rounded-md bg-zinc-100 p-4 dark:bg-zinc-800">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          <strong>Last number used:</strong>{' '}
          <span className="font-mono">{serialPrefix.lastNumber.toString().padStart(5, '0')}</span>
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
          Next auto-generated serial will be: {serialPrefix.prefix}-{(serialPrefix.lastNumber + 1).toString().padStart(5, '0')}
        </p>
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
          {pending ? 'Saving...' : 'Save Changes'}
        </button>
        <Link
          href="/dashboard/serial-prefixes"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
