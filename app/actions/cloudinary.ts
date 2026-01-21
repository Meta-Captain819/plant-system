'use server';

import { cloudinary } from '@/lib/cloudinary';
import { requireAuth } from '@/lib/rbac';

export async function generateUploadSignature() {
  await requireAuth();

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary configuration is missing. Please check your environment variables.');
  }

  const timestamp = Math.round(new Date().getTime() / 1000);
  const folder = 'plant_images';

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
    },
    apiSecret
  );

  return {
    signature,
    timestamp,
    cloudName,
    apiKey,
    folder,
  };
}
