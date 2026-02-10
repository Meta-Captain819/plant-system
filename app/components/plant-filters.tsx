'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition, useCallback } from 'react';

type PlantFiltersProps = {
  sites: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
  serialPrefixes: Array<{ id: string; prefix: string; description?: string | null }>;
};

export function PlantFilters({ sites, categories, serialPrefixes }: PlantFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [site, setSite] = useState(searchParams.get('site') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [serialPrefix, setSerialPrefix] = useState(searchParams.get('serialPrefix') || '');

  const buildParams = useCallback((nextSearch: string, nextSite: string, nextCategory: string, nextSerialPrefix: string) => {
    const params = new URLSearchParams();
    if (nextSearch.trim()) params.set('search', nextSearch.trim());
    if (nextSite) params.set('site', nextSite);
    if (nextCategory) params.set('category', nextCategory);
    if (nextSerialPrefix) params.set('serialPrefix', nextSerialPrefix);
    return params;
  }, []);

  // Debounced search effect - only triggers on search input changes
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = buildParams(search, site, category, serialPrefix);
      const query = params.toString();
      const newUrl = query ? `/dashboard/plants?${query}` : '/dashboard/plants';
      
      startTransition(() => {
        router.replace(newUrl);
      });
    }, 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleFilter = () => {
    const params = buildParams(search, site, category, serialPrefix);

    startTransition(() => {
      router.push(`/dashboard/plants?${params.toString()}`);
    });
  };

  const handleReset = () => {
    setSearch('');
    setSite('');
    setCategory('');
    setSerialPrefix('');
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
            {isPending && (
              <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                Searching...
              </span>
            )}
          </label>
          <div className="relative">
            <input
              id="search"
              type="text"
              placeholder="Plant ID, species, or serial number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              autoComplete="off"
            />
            {isPending && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg
                  className="h-4 w-4 animate-spin text-emerald-600 dark:text-emerald-400"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              </div>
            )}
          </div>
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
          <label htmlFor="serialPrefix" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Serial Prefix
          </label>
          <select
            id="serialPrefix"
            value={serialPrefix}
            onChange={(e) => setSerialPrefix(e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">All serial prefixes</option>
            {serialPrefixes.map((prefix) => (
              <option key={prefix.id} value={prefix.id}>
                {prefix.prefix}
              </option>
            ))}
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
