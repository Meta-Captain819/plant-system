import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin } from '@/lib/rbac';
import { DeletePlantButton } from '../../components/delete-button';
import { PlantFilters } from '../../components/plant-filters';
import { Suspense } from 'react';
import Image from 'next/image';
import type { Prisma } from '@/generated/prisma/client';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function PlantsPage(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams;
  const user = await requireAuth();

  const search = typeof searchParams.search === 'string' ? searchParams.search : '';
  const siteId = typeof searchParams.site === 'string' ? searchParams.site : '';
  const categoryId = typeof searchParams.category === 'string' ? searchParams.category : '';
  const vigor = typeof searchParams.vigor === 'string' ? searchParams.vigor : '';

  const where: Prisma.PlantWhereInput = {};
  
  if (search) {
    where.OR = [
      { plantId: { contains: search, mode: 'insensitive' } },
      { species: { contains: search, mode: 'insensitive' } },
    ];
  }
  
  if (siteId) {
    where.siteId = siteId;
  }
  
  if (categoryId) {
    where.categoryId = categoryId;
  }
  
  if (vigor) {
    where.vigor = { contains: vigor, mode: 'insensitive' };
  }

  const [plants, sites, categories] = await Promise.all([
    prisma.plant.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        site: { select: { name: true } },
        category: { select: { name: true } },
        createdBy: { select: { email: true } },
        media: {
          orderBy: { order: 'asc' },
          take: 1,
        },
      },
    }),
    prisma.site.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Plants
          </h1>
          <Link
            href="/dashboard/plants/new"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Register Plant
          </Link>
        </div>

        <div className="mb-6">
          <Suspense fallback={<div className="h-32 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />}>
            <PlantFilters sites={sites} categories={categories} />
          </Suspense>
        </div>

        {plants.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">
              {search || siteId || categoryId || vigor
                ? 'No plants found matching your filters.'
                : 'No plants found. Register your first plant to get started.'}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card Layout */}
            <div className="block md:hidden space-y-4">
              {plants.map((plant) => {
                const canEdit = isAdmin(user.role);
                return (
                  <div key={plant.id} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex gap-4">
                      {plant.media[0] ? (
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md relative">
                          <Image
                            src={plant.media[0].cloudinaryUrl}
                            alt={plant.species}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="h-16 w-16 shrink-0 rounded-md bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center">
                          <svg className="h-8 w-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                              {plant.species}
                            </h3>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">
                              Plant ID: {plant.plantId}
                            </p>
                          </div>
                          <div className="flex gap-2 ml-2">
                            <Link
                              href={`/dashboard/plants/${plant.id}`}
                              className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                            >
                              View
                            </Link>
                            {canEdit && (
                              <>
                                <Link
                                  href={`/dashboard/plants/${plant.id}/edit`}
                                  className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                                >
                                  Edit
                                </Link>
                                <DeletePlantButton plantId={plant.id} />
                              </>
                            )}
                          </div>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-emerald-700 dark:text-emerald-400">Zone:</span> {plant.zoneNumber}
                          </div>
                          <div>
                            <span className="font-medium text-emerald-700 dark:text-emerald-400">Pit:</span> {plant.pitNumber}
                          </div>
                          <div>
                            <span className="font-medium">Site:</span> {plant.site.name}
                          </div>
                          <div>
                            <span className="font-medium">Category:</span> {plant.category.name}
                          </div>
                          <div>
                            <span className="font-medium">Health:</span> {plant.healthScore}/10
                          </div>
                          <div>
                            <span className="font-medium">Risk:</span> {plant.riskRating}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Image
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Plant ID
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Zone Number
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Pit Number
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Species
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Site
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Health
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Risk
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {plants.map((plant) => {
                    const canEdit = isAdmin(user.role);

                    return (
                      <tr key={plant.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                        <td className="px-4 py-3">
                          {plant.media[0] ? (
                            <div className="h-12 w-12 overflow-hidden rounded-md relative">
                              <Image
                                src={plant.media[0].cloudinaryUrl}
                                alt={plant.species}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-zinc-100 dark:bg-zinc-800">
                              <svg
                                className="h-6 w-6 text-zinc-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-zinc-900 dark:text-zinc-50">
                          {plant.plantId}
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          {plant.zoneNumber}
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          {plant.pitNumber}
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-900 dark:text-zinc-50">
                          {plant.species}
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {plant.site.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {plant.category.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {plant.healthScore}/5
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                              plant.riskRating === 'Critical'
                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                : plant.riskRating === 'High'
                                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                                  : plant.riskRating === 'Medium'
                                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                    : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            }`}
                          >
                            {plant.riskRating}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Link
                              href={`/dashboard/plants/${plant.id}`}
                              className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                            >
                              View
                            </Link>
                            {canEdit && (
                              <>
                                <Link
                                  href={`/dashboard/plants/${plant.id}/edit`}
                                  className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                                >
                                  Edit
                                </Link>
                                <DeletePlantButton plantId={plant.id} />
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          </>
        )}
      </div>
    </div>
  );
}
