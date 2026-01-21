'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';

type PlantFiltersProps = {
  sites: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
};

export function PlantFilters({ sites, categories }: PlantFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [site, setSite] = useState(searchParams.get('site') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [health, setHealth] = useState(searchParams.get('health') || '');

  const handleFilter = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (site) params.set('site', site);
    if (category) params.set('category', category);
    if (health) params.set('health', health);

    startTransition(() => {
      router.push(`/dashboard/plants?${params.toString()}`);
    });
  };

  const handleReset = () => {
    setSearch('');
    setSite('');
    setCategory('');
    setHealth('');
    startTransition(() => {
      router.push('/dashboard/plants');
    });
  };

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <label htmlFor="search" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Search
          </label>
          <input
            id="search"
            type="text"
            placeholder="Plant ID or species..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFilter()}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div>
          <label htmlFor="site" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Site
          </label>
          <select
            id="site"
            value={site}
            onChange={(e) => setSite(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">All sites</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="health" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Health Status
          </label>
          <select
            id="health"
            value={health}
            onChange={(e) => setHealth(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">All statuses</option>
            <option value="EXCELLENT">Excellent</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
            <option value="POOR">Poor</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          onClick={handleFilter}
          disabled={isPending}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {isPending ? 'Filtering...' : 'Apply Filters'}
        </button>
        <button
          onClick={handleReset}
          disabled={isPending}
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 disabled:opacity-50"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
