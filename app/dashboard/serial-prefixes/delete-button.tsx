'use client';

import { useTransition } from 'react';
import { deleteSerialPrefix } from '@/app/actions/serial-prefixes';

type Props = {
  prefixId: string;
  plantsCount: number;
};

export function DeleteSerialPrefixButton({ prefixId, plantsCount }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (plantsCount > 0) {
      alert(`Cannot delete: ${plantsCount} plant(s) are using this prefix.`);
      return;
    }
    
    if (!confirm('Are you sure you want to delete this serial prefix?')) {
      return;
    }

    startTransition(async () => {
      try {
        await deleteSerialPrefix(prefixId);
      } catch (error) {
        console.error('Delete error:', error);
        alert('Failed to delete serial prefix');
      }
    });
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="rounded-md bg-red-100 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-200 disabled:opacity-50 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
    >
      {isPending ? 'Deleting...' : 'Delete'}
    </button>
  );
}
