'use client';

import { useCallback, useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

interface ExportPlantsDropdownProps {
  selectedPlantIds?: string[];
  onClearSelection?: () => void;
}

export function ExportPlantsDropdown({
  selectedPlantIds = [],
  onClearSelection,
}: ExportPlantsDropdownProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExport = useCallback(
    async (exportSelected: boolean) => {
      setLoading(true);
      setError(null);
      setIsOpen(false);

      try {
        const params = new URLSearchParams();

        if (exportSelected) {
          if (selectedPlantIds.length === 0) {
            throw new Error('No plants selected for export');
          }
          params.set('plantIds', selectedPlantIds.join(','));
        } else {
          const search = searchParams.get('search');
          const siteId = searchParams.get('site');
          const categoryId = searchParams.get('category');
          const serialPrefixId = searchParams.get('serialPrefix');

          if (search) params.set('search', search);
          if (siteId) params.set('siteId', siteId);
          if (categoryId) params.set('categoryId', categoryId);
          if (serialPrefixId) params.set('serialPrefixId', serialPrefixId);
        }

        const url = `/api/plants/export?${params.toString()}`;
        const response = await fetch(url);

        if (!response.ok) {
          const body = await response.json().catch(() => null);

          if (response.status === 401) {
            throw new Error('You must be logged in to export data');
          }

          if (response.status === 403) {
            throw new Error('Only administrators can export plant data');
          }

          if (response.status === 404) {
            throw new Error('No plant data available for export');
          }

          if (response.status === 400) {
            throw new Error(body?.error || 'Invalid export request');
          }

          throw new Error(
            body?.error ?? `Export failed with status ${response.status}`,
          );
        }

        const disposition = response.headers.get('Content-Disposition');
        const filenameMatch = disposition?.match(/filename="?([^"]+)"?/);
        const filename = filenameMatch?.[1] ?? 'plants-export.xlsx';

        const blob = await response.blob();
        const url2 = window.URL.createObjectURL(blob);

        const anchor = document.createElement('a');
        anchor.href = url2;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();

        window.URL.revokeObjectURL(url2);
        anchor.remove();

        if (exportSelected && onClearSelection) {
          onClearSelection();
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'An unexpected error occurred';
        setError(message);
        console.error('[ExportPlantsDropdown]', err);
      } finally {
        setLoading(false);
      }
    },
    [selectedPlantIds, searchParams, onClearSelection],
  );

  const hasSelection = selectedPlantIds.length > 0;
  const hasFilters =
    searchParams.get('search') ||
    searchParams.get('site') ||
    searchParams.get('category') ||
    searchParams.get('serialPrefix');

  return (
    <div className="relative inline-flex flex-col items-start gap-1" ref={dropdownRef}>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <svg
                className="h-4 w-4 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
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
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Exporting…
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Export to Excel
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </>
          )}
        </button>

        {isOpen && !loading && (
          <div className="absolute right-0 z-10 mt-2 w-56 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 dark:bg-zinc-800 dark:ring-zinc-700">
            <div className="py-1">
              <button
                onClick={() => handleExport(false)}
                className="flex w-full items-center px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mr-3 h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <div className="flex-1 text-left">
                  <div>Export {hasFilters ? 'Filtered' : 'All'}</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {hasFilters ? 'With current filters' : 'All plants'}
                  </div>
                </div>
              </button>

              {hasSelection && (
                <button
                  onClick={() => handleExport(true)}
                  className="flex w-full items-center px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="mr-3 h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div className="flex-1 text-left">
                    <div>Export Selected</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {selectedPlantIds.length} plant{selectedPlantIds.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
