import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin, canBulkEdit } from '@/lib/rbac';
import { DeletePlantButton } from '../../components/delete-button';
import { PlantFilters } from '../../components/plant-filters';
import { Pagination } from '../../components/pagination';
import { PlantSelectionProvider } from '../../components/plant-selection-context';
import { PlantsPageHeader } from '../../components/plants-page-header';
import { PlantListItem, PlantListCheckbox, SelectAllCheckbox } from '../../components/plant-list-item';
import { Suspense } from 'react';
import Image from 'next/image';
import type { Prisma } from '@/generated/prisma/client';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const ITEMS_PER_PAGE = 30;

export default async function PlantsPage(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams;
  const user = await requireAuth();

  const search = typeof searchParams.search === 'string' ? searchParams.search : '';
  const siteId = typeof searchParams.site === 'string' ? searchParams.site : '';
  const categoryId = typeof searchParams.category === 'string' ? searchParams.category : '';
  const serialPrefixId = typeof searchParams.serialPrefix === 'string' ? searchParams.serialPrefix : '';
  const page = typeof searchParams.page === 'string' ? parseInt(searchParams.page) : 1;
  const currentPage = Math.max(1, isNaN(page) ? 1 : page);

  // Load sites, categories, and serial prefixes for filters first
  const [sites, categories, serialPrefixes] = await Promise.all([
    prisma.site.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    prisma.serialPrefix.findMany({
      select: { id: true, prefix: true },
      orderBy: { prefix: 'asc' },
    }),
  ]);

  return (
    <PlantSelectionProvider>
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <PlantsPageHeader
            isAdmin={isAdmin(user.role)}
            canBulkEdit={canBulkEdit(user.role)}
            sites={sites}
            categories={categories}
          />

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/dashboard/plants/new"
                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 text-center sm:text-left"
              >
                Register Plant
              </Link>
            </div>
          </div>

          <div className="mb-6">
            <PlantFilters sites={sites} categories={categories} serialPrefixes={serialPrefixes} />
          </div>

          <Suspense
            key={`${search}-${siteId}-${categoryId}-${serialPrefixId}-${currentPage}`}
            fallback={
              <div className="space-y-4">
                <div className="h-64 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-64 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              </div>
            }
          >
            <PlantsList
              search={search}
              siteId={siteId}
              categoryId={categoryId}
              serialPrefixId={serialPrefixId}
              currentPage={currentPage}
              user={user}
            />
          </Suspense>
        </div>
      </div>
    </PlantSelectionProvider>
  );
}

async function PlantsList({
  search,
  siteId,
  categoryId,
  serialPrefixId,
  currentPage,
  user,
}: {
  search: string;
  siteId: string;
  categoryId: string;
  serialPrefixId: string;
  currentPage: number;
  user: { id: string; email: string; role: string };
}) {
  const where: Prisma.PlantWhereInput = {};
  
  if (search) {
    where.OR = [
      { plantId: { contains: search, mode: 'insensitive' } },
      { species: { contains: search, mode: 'insensitive' } },
      { verificationNumber: { contains: search, mode: 'insensitive' } },
      { newSerialNumber: { contains: search, mode: 'insensitive' } },
    ];
  }
  
  if (siteId) {
    where.siteId = siteId;
  }
  
  if (categoryId) {
    where.categoryId = categoryId;
  }
  
  if (serialPrefixId) {
    where.serialPrefixId = serialPrefixId;
  }

  const [plants, totalCount] = await Promise.all([
    prisma.plant.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (currentPage - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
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
    prisma.plant.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  if (plants.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-zinc-600 dark:text-zinc-400">
          {search || siteId || categoryId || serialPrefixId
            ? 'No plants found matching your filters.'
            : 'No plants found. Register your first plant to get started.'}
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Card Layout - Small screens */}
      <div className="block md:hidden">
        {plants.length > 0 && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <SelectAllCheckbox plantIds={plants.map((p) => p.id)} />
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Select All
            </span>
          </div>
        )}
        <div className="space-y-4">
          {plants.map((plant) => {
            const canEdit = isAdmin(user.role as 'ADMIN' | 'EDITOR' | 'VIEWER');
            return (
              <PlantListItem
                key={plant.id}
                plant={{
                  id: plant.id,
                  plantId: plant.plantId,
                  species: plant.species,
                  zoneNumber: plant.zoneNumber,
                  pitNumber: plant.pitNumber,
                  verificationNumber: plant.verificationNumber,
                  newSerialNumber: plant.newSerialNumber,
                  healthScore: plant.healthScore,
                  site: plant.site,
                  category: plant.category,
                  media: plant.media,
                }}
                canEdit={canEdit}
                layout="mobile"
              />
            );
          })}
        </div>
      </div>

      {/* Tablet Table Layout - Medium screens */}
      <div className="hidden md:block lg:hidden overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/50">
              <tr>
                <th className="px-3 py-2 text-left">
                  <SelectAllCheckbox plantIds={plants.map((p) => p.id)} />
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Image
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Plant ID
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Zone/Pit
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Species
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Site
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Verification No.
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  New Serial
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {plants.map((plant) => {
                const canEdit = isAdmin(user.role as 'ADMIN' | 'EDITOR' | 'VIEWER');

                return (
                  <tr key={plant.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <td className="px-3 py-2">
                      <PlantListCheckbox plantId={plant.id} />
                    </td>
                    <td className="px-3 py-2">
                      {plant.media[0] ? (
                        <div className="h-10 w-10 overflow-hidden rounded-md relative">
                          <Image
                            src={plant.media[0].cloudinaryUrl}
                            alt={plant.species}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-zinc-100 dark:bg-zinc-800">
                          <svg
                            className="h-5 w-5 text-zinc-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-216l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs font-mono text-zinc-900 dark:text-zinc-50">
                      {plant.plantId}
                    </td>
                    <td className="px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {plant.zoneNumber}/{plant.pitNumber}
                    </td>
                    <td className="px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50 max-w-[120px] truncate">
                      {plant.species}
                    </td>
                    <td className="px-3 py-2 text-xs text-zinc-600 dark:text-zinc-400 max-w-[100px] truncate">
                      {plant.site.name}
                    </td>
                    <td className="px-3 py-2 text-xs text-zinc-600 dark:text-zinc-400 max-w-[100px] truncate">
                      {plant.verificationNumber || 'N/A'}
                    </td>
                    <td className="px-3 py-2 text-xs text-zinc-600 dark:text-zinc-400 max-w-[100px] truncate">
                      {plant.newSerialNumber || 'N/A'}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-1">
                        <Link
                          href={`/dashboard/plants/${plant.id}`}
                          className="rounded px-2 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:text-zinc-50 dark:hover:bg-zinc-800"
                        >
                          View
                        </Link>
                        {canEdit && (
                          <>
                            <Link
                              href={`/dashboard/plants/${plant.id}/edit`}
                              className="rounded px-2 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:text-zinc-50 dark:hover:bg-zinc-800"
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

      {/* Desktop Table Layout - Large screens */}
      <div className="hidden lg:block overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/50">
              <tr>
                <th className="px-4 py-3 text-left">
                  <SelectAllCheckbox plantIds={plants.map((p) => p.id)} />
                </th>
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
                  Verification No.
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  New Serial No.
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {plants.map((plant) => {
                const canEdit = isAdmin(user.role as 'ADMIN' | 'EDITOR' | 'VIEWER');

                return (
                  <tr key={plant.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <td className="px-4 py-3">
                      <PlantListCheckbox plantId={plant.id} />
                    </td>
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
                    <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                      {plant.verificationNumber || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                      {plant.newSerialNumber || 'N/A'}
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

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        itemsPerPage={ITEMS_PER_PAGE}
        searchParams={{ search, site: siteId, category: categoryId, serialPrefix: serialPrefixId }}
      />
    </>
  );
}
