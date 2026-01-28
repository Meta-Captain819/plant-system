import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin } from '@/lib/rbac';
import { EditSerialPrefixForm } from './edit-form';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditSerialPrefixPage({ params }: Props) {
  const user = await requireAuth();
  const { id } = await params;

  const serialPrefix = await prisma.serialPrefix.findUnique({
    where: { id },
  });

  if (!serialPrefix) {
    notFound();
  }

  const canEdit = isAdmin(user.role) || serialPrefix.createdByUserId === user.id;

  if (!canEdit) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto w-full max-w-2xl space-y-8">
        <div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Editing Serial Prefix
          </p>
          <h1 className="font-mono text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            {serialPrefix.prefix}
          </h1>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <EditSerialPrefixForm serialPrefix={serialPrefix} />
        </div>
      </div>
    </div>
  );
}
