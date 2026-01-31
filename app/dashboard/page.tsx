import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import Image from 'next/image';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  const isAdmin = session.user.role === 'ADMIN';
  const isViewer = session.user.role === 'VIEWER';
  const isEditor = session.user.role === 'EDITOR';
  const userId = session.user.id;

  const showAllData = isAdmin || isViewer || isEditor;

  const [plantsCount, sitesCount, categoriesCount, recentPlants] = await Promise.all([
    prisma.plant.count({ where: showAllData ? {} : { createdByUserId: userId } }),
    prisma.site.count({ where: showAllData ? {} : { createdByUserId: userId } }),
    prisma.category.count({ where: showAllData ? {} : { createdByUserId: userId } }),
    prisma.plant.findMany({
      where: showAllData ? {} : { createdByUserId: userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        site: true,
        category: true,
        media: { take: 1 },
      },
    }),
  ]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Welcome back, {session.user.email}
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            {isAdmin ? 'Admin Dashboard - Full System Overview' : isViewer ? 'Viewer Dashboard - Read-Only System Overview' : 'Editor Dashboard - Full System View'}
          </p>
        </div>

        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Total Plants</p>
                  <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">{plantsCount}</p>
                </div>
                <div className="rounded-full bg-emerald-100 p-3 dark:bg-emerald-900/50">
                  <svg className="h-8 w-8 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
              </div>
              <Link href="/dashboard/plants" className="mt-4 block text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300">
                View all plants →
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Active Sites</p>
                  <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">{sitesCount}</p>
                </div>
                <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/50">
                  <svg className="h-8 w-8 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>
              <Link href="/dashboard/sites" className="mt-4 block text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                Manage sites →
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Categories</p>
                  <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">{categoriesCount}</p>
                </div>
                <div className="rounded-full bg-purple-100 p-3 dark:bg-purple-900/50">
                  <svg className="h-8 w-8 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
              </div>
              <Link href="/dashboard/categories" className="mt-4 block text-sm font-medium text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300">
                Manage categories →
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Recently Added Plants</h2>
              </div>
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {recentPlants.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <p className="text-zinc-600 dark:text-zinc-400">No plants registered yet</p>
                    <Link
                      href="/dashboard/plants/new"
                      className="mt-4 inline-block text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                    >
                      Register your first plant →
                    </Link>
                  </div>
                ) : (
                  recentPlants.map((plant) => (
                    <Link
                      key={plant.id}
                      href={`/dashboard/plants/${plant.id}`}
                      className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    >
                      {plant.media[0] ? (
                        <div className="h-12 w-12 rounded-lg relative overflow-hidden">
                          <Image
                            src={plant.media[0].cloudinaryUrl}
                            alt={plant.species}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                          <svg className="h-6 w-6 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                          </svg>
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-zinc-900 dark:text-zinc-50">{plant.species}</p>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          {plant.plantId} • {plant.site.name}
                        </p>
                      </div>
                      <div className="text-sm text-zinc-600 dark:text-zinc-400">
                        {new Date(plant.createdAt).toLocaleDateString()}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Quick Actions</h2>
              </div>
              <div className="p-6 space-y-3">
                {!isViewer && (
                  <>
                    <Link
                      href="/dashboard/plants/new"
                      className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="font-medium text-zinc-900 dark:text-zinc-50">Register Plant</span>
                    </Link>
                    <Link
                      href="/dashboard/sites/new"
                      className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="font-medium text-zinc-900 dark:text-zinc-50">Add Site</span>
                    </Link>
                    <Link
                      href="/dashboard/categories/new"
                      className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      <svg className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="font-medium text-zinc-900 dark:text-zinc-50">Add Category</span>
                    </Link>
                  </>
                )}
                {isAdmin && (
                  <Link
                    href="/dashboard/invitations"
                    className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                    <span className="font-medium text-zinc-900 dark:text-zinc-50">Invite Editor</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
