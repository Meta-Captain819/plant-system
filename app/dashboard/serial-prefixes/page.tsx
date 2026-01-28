import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin } from '@/lib/rbac';
import { DeleteSerialPrefixButton } from './delete-button';

export default async function SerialPrefixesPage() {
  const user = await requireAuth();

  const serialPrefixes = await prisma.serialPrefix.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      createdBy: {
        select: {
          email: true,
        },
      },
      _count: {
        select: { plants: true },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Serial Prefixes
          </h1>
          <Link
            href="/dashboard/serial-prefixes/new"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Create Prefix
          </Link>
        </div>

        {serialPrefixes.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">
              No serial prefixes found. Create your first prefix to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {serialPrefixes.map((prefix) => {
              const canEdit =
                isAdmin(user.role) || prefix.createdByUserId === user.id;

              return (
                <div
                  key={prefix.id}
                  className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                      {prefix.prefix}
                    </h2>
                    <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                      {prefix._count.plants} plants
                    </span>
                  </div>
                  {prefix.description && (
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {prefix.description}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-500">
                    Last number: {prefix.lastNumber.toString().padStart(5, '0')}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                    Created by {prefix.createdBy.email}
                  </p>
                  {canEdit && (
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/dashboard/serial-prefixes/${prefix.id}/edit`}
                        className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                      >
                        Edit
                      </Link>
                      <DeleteSerialPrefixButton prefixId={prefix.id} plantsCount={prefix._count.plants} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
