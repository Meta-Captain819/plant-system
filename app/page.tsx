import PlantSearchForm from './components/plant-search-form';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Plant Registration Platform',
  description: 'Search and view plant profiles by Plant ID',
};

export const revalidate = 3600;

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col bg-linear-to-br from-emerald-50 via-white to-teal-50 dark:from-zinc-950 dark:via-black dark:to-emerald-950">
      <header className="absolute right-0 top-0 p-6">
        <Link
          href="/login"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-600 dark:hover:text-zinc-400"
        >
          Staff Login
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="w-full max-w-4xl space-y-12">
          <div className="space-y-6 text-center">
            <div className="inline-flex items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 dark:border-emerald-900 dark:bg-emerald-950">
              <svg
                className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                />
              </svg>
              <span className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
                Professional Plant Management System
              </span>
            </div>

            <h1 className="text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl">
              Plant Registration
              <span className="block bg-linear-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-400">
                Platform
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              Access comprehensive plant profiles with detailed health
              assessments, inspection records, and GPS-tracked locations.
              Search by unique Plant ID for instant access to professional
              arborist documentation.
            </p>
          </div>

          <div className="mx-auto w-full max-w-xl">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900/50 dark:shadow-zinc-950/50">
              <div className="bg-linear-to-r from-emerald-500 to-teal-500 p-6">
                <h2 className="text-xl font-semibold text-white">
                  Find a Plant
                </h2>
                <p className="mt-1 text-sm text-emerald-50">
                  Enter the exact Plant ID to access the full profile
                </p>
              </div>
              <div className="p-6">
                <PlantSearchForm />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-8 text-sm text-zinc-500 dark:text-zinc-600">
              <div className="flex items-center gap-2">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Secure Access</span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                <span>Instant Results</span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                  />
                </svg>
                <span>QR & PDF Export</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-zinc-200 bg-white/50 py-6 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mx-auto max-w-4xl px-8 text-center text-sm text-zinc-500 dark:text-zinc-600">
          Plant Registration Platform &copy; {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
}
