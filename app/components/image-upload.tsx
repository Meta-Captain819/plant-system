'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { generateUploadSignature } from '@/app/actions/cloudinary';
import { addPlantMedia } from '@/app/actions/media';

type Props = {
  plantId: string;
};

type UploadedImage = {
  publicId: string;
  url: string;
  caption?: string;
};

export function ImageUpload({ plantId }: Props) {
  const [uploading, setUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [isPending, startTransition] = useTransition();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);

    try {
      const signatureData = await generateUploadSignature();

      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', signatureData.folder);
        formData.append('api_key', signatureData.apiKey);
        formData.append('timestamp', signatureData.timestamp.toString());
        formData.append('signature', signatureData.signature);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
          {
            method: 'POST',
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        const data = await response.json();

        setUploadedImages((prev) => [
          ...prev,
          {
            publicId: data.public_id,
            url: data.secure_url,
          },
        ]);

        startTransition(async () => {
          await addPlantMedia(plantId, data.public_id, data.secure_url);
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="image-upload"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Upload Images
        </label>
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          disabled={uploading || isPending}
          className="mt-1 block w-full text-sm text-zinc-900 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-800 dark:text-zinc-50 dark:file:bg-zinc-50 dark:file:text-zinc-900 dark:hover:file:bg-zinc-200"
        />
        {(uploading || isPending) && (
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {uploading ? 'Uploading...' : 'Saving...'}
          </p>
        )}
      </div>

      {uploadedImages.length > 0 && (
        <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {uploadedImages.map((image) => (
            <div
              key={image.publicId}
              className="relative aspect-square overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
            >
              <Image
                src={image.url}
                alt="Uploaded"
                fill
                sizes="(max-width: 640px) 25vw, (max-width: 1024px) 20vw, 150px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
