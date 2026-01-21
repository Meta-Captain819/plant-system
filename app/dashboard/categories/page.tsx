import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin } from '@/lib/rbac';
import { DeleteCategoryButton } from './delete-button';

export default async function CategoriesPage() {
  const user = await requireAuth();

  const categories = await prisma.category.findMany({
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
            Categories
          </h1>
          <Link
            href="/dashboard/categories/new"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Create Category
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">
              No categories found. Create your first category to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const canEdit =
                isAdmin(user.role) || category.createdByUserId === user.id;

              return (
                <div
                  key={category.id}
                  className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {category.description}
                    </p>
                  )}
                  <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">
                    Created by {category.createdBy.email}
                  </p>
                  {canEdit && (
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/dashboard/categories/${category.id}/edit`}
                        className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                      >
                        Edit
                      </Link>
                      <DeleteCategoryButton categoryId={category.id} />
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
