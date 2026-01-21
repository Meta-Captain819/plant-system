'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { deletePlantMedia, updatePlantMediaCaption } from '@/app/actions/media';
import type { PlantMedia } from '@/generated/prisma/client';

type Props = {
  media: PlantMedia[];
};

export function PlantMediaGallery({ media }: Props) {
  const [isPending, startTransition] = useTransition();
  const [editingCaption, setEditingCaption] = useState<string | null>(null);
  const [captionValue, setCaptionValue] = useState('');

  const handleDelete = (mediaId: string) => {
    if (!confirm('Are you sure you want to delete this image?')) {
      return;
    }

    startTransition(async () => {
      const result = await deletePlantMedia(mediaId);
      if (result.error) {
        alert(result.error);
      }
    });
  };

  const handleEditCaption = (mediaId: string, currentCaption: string | null) => {
    setEditingCaption(mediaId);
    setCaptionValue(currentCaption || '');
  };

  const handleSaveCaption = (mediaId: string) => {
    startTransition(async () => {
      const result = await updatePlantMediaCaption(mediaId, captionValue);
      if (result.error) {
        alert(result.error);
      } else {
        setEditingCaption(null);
      }
    });
  };

  if (media.length === 0) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        No images uploaded yet.
      </p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {media.map((item) => (
        <div
          key={item.id}
          className="relative overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
        >
          <div className="aspect-square relative">
            <Image
              src={item.cloudinaryUrl}
              alt={item.caption || 'Plant image'}
              fill
              sizes="(max-width: 640px) 100vw, 300px"
              className="object-cover"
            />
          </div>
          <div className="p-3 space-y-2">
            {editingCaption === item.id ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={captionValue}
                  onChange={(e) => setCaptionValue(e.target.value)}
                  placeholder="Add caption..."
                  className="w-full rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSaveCaption(item.id)}
                    disabled={isPending}
                    className="rounded-md bg-zinc-900 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingCaption(null)}
                    disabled={isPending}
                    className="rounded-md border border-zinc-300 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {item.caption && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {item.caption}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditCaption(item.id, item.caption)}
                    disabled={isPending}
                    className="rounded-md bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-200 disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                  >
                    {item.caption ? 'Edit Caption' : 'Add Caption'}
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={isPending}
                    className="rounded-md bg-red-100 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-200 disabled:opacity-50 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
