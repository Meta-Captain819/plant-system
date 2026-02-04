import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import Link from 'next/link';
import { ChangePasswordForm } from './change-password-form';

export const metadata = {
  title: 'Profile - Plant Registry',
  description: 'Manage your profile and account settings',
};

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Profile Settings
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Manage your account information and security settings
          </p>
        </div>

        {/* Account Information */}
        <div className="mb-6 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 bg-zinc-50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-800/50">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Account Information
            </h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Email Address
              </label>
              <p className="mt-1 text-zinc-900 dark:text-zinc-50">{session.user.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Role
              </label>
              <div className="mt-1">
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                  {session.user.role}
                </span>
              </div>
            </div>
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {session.user.role === 'ADMIN' && 'You have full administrative access to the system.'}
                {session.user.role === 'EDITOR' && 'You can view all data and create new records.'}
                {session.user.role === 'VIEWER' && 'You have read-only access to all data.'}
              </p>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="mb-6 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 bg-zinc-50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-800/50">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Change Password
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Update your password to keep your account secure
            </p>
          </div>
          <div className="p-6">
            <ChangePasswordForm />
          </div>
        </div>

        {/* Reset Password via Email */}
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 bg-zinc-50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-800/50">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Reset Password via Email
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Send yourself a password reset link via email
            </p>
          </div>
          <div className="p-6">
            <div className="rounded-md bg-blue-50 p-4 dark:bg-blue-900/20">
              <div className="flex">
                <div className="shrink-0">
                  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    A password reset link will be sent to <strong>{session.user.email}</strong>. The link will expire in 1 hour.
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Link
                href="/reset-password"
                className="inline-flex justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
              >
                Send reset link
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
