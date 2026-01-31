'use client';

import { useActionState } from 'react';
import {
  inviteUser,
  type InvitationFormState,
} from '@/app/actions/invitations';

export function InviteEditorForm() {
  const [state, action, pending] = useActionState<InvitationFormState, FormData>(
    inviteUser,
    undefined as unknown as InvitationFormState
  );

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Invite User
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Generate credentials for a new user account.
      </p>

      <form action={action} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            User Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            disabled={pending}
            className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-zinc-500 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            placeholder="user@example.com"
          />
          {state?.errors?.email && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {state.errors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="role"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Role
          </label>
          <select
            id="role"
            name="role"
            required
            disabled={pending}
            className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-zinc-500 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          >
            <option value="EDITOR">Editor</option>
            <option value="VIEWER">Viewer</option>
          </select>
          {state?.errors?.role && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {state.errors.role[0]}
            </p>
          )}
        </div>

        {state?.message && (
          <div className="rounded-md bg-zinc-50 p-4 dark:bg-zinc-800/60">
            <p className="text-sm text-zinc-800 dark:text-zinc-200">
              {state.message}
            </p>
          </div>
        )}

        {state?.invitedUser && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/40 dark:bg-emerald-900/20">
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              Generated credentials
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-emerald-800/80 dark:text-emerald-200/80">
                  Email
                </dt>
                <dd className="font-mono text-emerald-900 dark:text-emerald-100">
                  {state.invitedUser.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-emerald-800/80 dark:text-emerald-200/80">
                  Temporary password
                </dt>
                <dd className="font-mono text-emerald-900 dark:text-emerald-100">
                  {state.invitedUser.temporaryPassword}
                </dd>
              </div>
            </dl>
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {pending ? 'Generating...' : 'Generate Credentials'}
        </button>
      </form>
    </div>
  );
}
