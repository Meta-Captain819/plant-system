'use client';

import { deleteSite } from '@/app/actions/sites';
import { useState } from 'react';

export function DeleteSiteButton({ siteId }: { siteId: string }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this site?')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteSite(siteId);
    } catch (error) {
      alert('Failed to delete site');
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="rounded-md bg-red-100 px-3 py-1.5 text-sm font-medium text-red-900 hover:bg-red-200 disabled:opacity-50 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
    >
      {isDeleting ? 'Deleting...' : 'Delete'}
    </button>
  );
}
