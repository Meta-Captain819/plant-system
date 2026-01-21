'use client';

import { useState } from 'react';
import Image from 'next/image';

type Props = {
  images: Array<{
    id: string;
    cloudinaryUrl: string;
    caption: string | null;
  }>;
  species: string;
};

export function ImageGallery({ images, species }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);


  if (images.length === 0) {
    return null;
  }

  const selectedImage = images[selectedIndex];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 mx-auto max-w-xl md:max-w-2xl">
        <div className="aspect-4/3 sm:aspect-3/2 relative">
          <Image
            src={selectedImage.cloudinaryUrl}
            alt={selectedImage.caption || species}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 640px"
            priority={selectedIndex === 0}
            className={`object-contain transition-opacity duration-300 ease-in-out ${loaded ? 'opacity-100' : 'opacity-0'}`}
            onLoadingComplete={() => setLoaded(true)}
          />
        </div>
        {selectedImage.caption && (
          <div className="bg-white p-3 dark:bg-zinc-900">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {selectedImage.caption}
            </p>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={`View image ${index + 1}`}
              onClick={() => {
                setSelectedIndex(index);
                setLoaded(false);
              }}
              className={`overflow-hidden rounded-md border-2 transition-all ${
                index === selectedIndex
                  ? 'border-zinc-900 dark:border-zinc-50'
                  : 'border-transparent hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="aspect-square relative">
                <Image
                  src={image.cloudinaryUrl}
                  alt={image.caption || `${species} ${index + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
