'use client';

import Link from 'next/link';

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemsPerPage: number;
  searchParams: Record<string, string>;
};

export function Pagination({
  currentPage,
  totalPages,
  totalCount,
  itemsPerPage,
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const buildUrl = (page: number) => {
    const params = new URLSearchParams(
      Object.fromEntries(
        Object.entries({ ...searchParams, page: String(page) }).filter(
          ([, v]) => v
        )
      )
    );
    return `?${params.toString()}`;
  };

  const renderPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else if (currentPage <= 3) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i);
      }
    } else if (currentPage >= totalPages - 2) {
      for (let i = totalPages - 4; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      for (let i = currentPage - 2; i <= currentPage + 2; i++) {
        pages.push(i);
      }
    }
    return pages;
  };

  return (
    <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
        {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount}{' '}
        plants
      </p>
      <div className="flex items-center gap-2">
        {currentPage > 1 ? (
          <Link
            href={buildUrl(currentPage - 1)}
            className="rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
          >
            Previous
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-400 dark:bg-zinc-800">
            Previous
          </span>
        )}

        <div className="flex items-center gap-1">
          {renderPageNumbers().map((pageNum) => (
            <Link
              key={pageNum}
              href={buildUrl(pageNum)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                currentPage === pageNum
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700'
              }`}
            >
              {pageNum}
            </Link>
          ))}
        </div>

        {currentPage < totalPages ? (
          <Link
            href={buildUrl(currentPage + 1)}
            className="rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
          >
            Next
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-400 dark:bg-zinc-800">
            Next
          </span>
        )}
      </div>
    </div>
  );
}
