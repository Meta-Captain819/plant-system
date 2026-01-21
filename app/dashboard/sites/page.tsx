import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin } from '@/lib/rbac';
import { DeleteSiteButton } from './delete-button';

export default async function SitesPage() {
  const user = await requireAuth();

  const sites = await prisma.site.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      createdBy: {
        select: {
          email: true,
        },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Sites
          </h1>
          <Link
            href="/dashboard/sites/new"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Create Site
          </Link>
        </div>

        {sites.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">
              No sites found. Create your first site to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => {
              const canEdit =
                isAdmin(user.role) || site.createdByUserId === user.id;

              return (
                <div
                  key={site.id}
                  className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {site.name}
                  </h2>
                  {site.description && (
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {site.description}
                    </p>
                  )}
                  <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">
                    Created by {site.createdBy.email}
                  </p>
                  {canEdit && (
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/dashboard/sites/${site.id}/edit`}
                        className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                      >
                        Edit
                      </Link>
                      <DeleteSiteButton siteId={site.id} />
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
