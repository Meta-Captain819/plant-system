import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/rbac';
import { InviteEditorForm } from '../../components/invite-form';

export default async function InvitationsPage() {
  await requireAdmin();

  const invitations = await prisma.invitationAuditLog.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      invitedBy: {
        select: { email: true },
      },
      invitedUser: {
        select: { email: true },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <div>
          <Link
            href="/dashboard"
            className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="mt-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Invitations
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Admin-only editor invitations and audit log.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <InviteEditorForm />

          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Invitation Audit Log
            </h2>

            {invitations.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
                No invitations have been created yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-zinc-500 dark:text-zinc-400">
                    <tr>
                      <th className="py-2 pr-4">Invited Email</th>
                      <th className="py-2 pr-4">Invited By</th>
                      <th className="py-2">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {invitations.map((inv) => (
                      <tr key={inv.id} className="text-zinc-900 dark:text-zinc-100">
                        <td className="py-3 pr-4 font-mono">
                          {inv.invitedUser.email}
                        </td>
                        <td className="py-3 pr-4">{inv.invitedBy.email}</td>
                        <td className="py-3 text-zinc-600 dark:text-zinc-400">
                          {inv.createdAt.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
