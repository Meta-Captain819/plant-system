'use client';

import { deletePlant } from '@/app/actions/plants';
import { useTransition } from 'react';

export function DeletePlantButton({ plantId }: { plantId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!confirm('Are you sure you want to delete this plant?')) {
      return;
    }

    startTransition(async () => {
      const result = await deletePlant(plantId);
      if (result.error) {
        alert(result.error);
      }
    });
  };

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
