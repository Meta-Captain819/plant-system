import Link from 'next/link';

export default function PlantNotFound() {
  return (
    <div className="relative flex min-h-screen flex-col bg-linear-to-br from-emerald-50 via-white to-teal-50 dark:from-zinc-950 dark:via-black dark:to-emerald-950">
      <main className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="w-full max-w-2xl space-y-8 text-center">
          {/* Animated Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-20"></div>
              <div className="relative rounded-full bg-emerald-100 p-8 dark:bg-emerald-900/30">
                <svg
                  className="h-24 w-24 text-emerald-600 dark:text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Main Message */}
          <div className="space-y-4">
            <h1 className="text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Plant Not Found
            </h1>
            <p className="mx-auto max-w-lg text-lg text-zinc-600 dark:text-zinc-400">
              We couldn&apos;t find a plant with that ID in our system. Please check
              the Plant ID and try again!
            </p>
          </div>

          {/* Helpful Information */}
          <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-start gap-3 text-left">
              <svg
                className="h-5 w-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="space-y-1">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  Common Issues
                </p>
                <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
                  <li>• Check for typos in the Plant ID</li>
                  <li>• Ensure you&apos;re using the exact ID format</li>
                  <li>• The plant may not be registered yet</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-emerald-600 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl hover:shadow-emerald-500/40 dark:from-emerald-500 dark:to-teal-500"
            >
              <svg
                className="h-4 w-4 transition-transform group-hover:-translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Search
            </Link>
            
          </div>

        </div>
      </main>
    </div>
  );
}
