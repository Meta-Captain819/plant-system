import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/rbac';
import { PlantFormWithImages } from './plant-form-with-images';

export default async function NewPlantPage() {
  await requireAuth();

  const [sites, categories, serialPrefixes] = await Promise.all([
    prisma.site.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true, createdAt: true, updatedAt: true, createdByUserId: true },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true, createdAt: true, updatedAt: true, createdByUserId: true },
    }),
    prisma.serialPrefix.findMany({
      orderBy: { prefix: 'asc' },
      select: { id: true, prefix: true, description: true, lastNumber: true, createdAt: true, updatedAt: true, createdByUserId: true },
    }),
  ]);

  if (sites.length === 0 || categories.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
        <div className="mx-auto w-full max-w-4xl space-y-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Register Plant
          </h1>
          <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="mb-4 text-zinc-600 dark:text-zinc-400">
              Before registering a plant, you need to create at least one site and one category.
            </p>
            <div className="flex gap-4">
              {sites.length === 0 && (
                <Link
                  href="/dashboard/sites/new"
                  className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Create Site
                </Link>
              )}
              {categories.length === 0 && (
                <Link
                  href="/dashboard/categories/new"
                  className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Create Category
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto w-full max-w-4xl space-y-8">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          Register Plant
        </h1>
        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <PlantFormWithImages sites={sites} categories={categories} serialPrefixes={serialPrefixes} />
        </div>
      </div>
    </div>
  );
}
