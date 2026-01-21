'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAuth, canModifyResource } from '@/lib/rbac';
import { cloudinary } from '@/lib/cloudinary';

export async function addPlantMedia(
  plantId: string,
  cloudinaryPublicId: string,
  cloudinaryUrl: string,
  caption?: string
): Promise<{ error?: string }> {
  const user = await requireAuth();

  try {
    const plant = await prisma.plant.findUnique({
      where: { id: plantId },
      select: { createdByUserId: true },
    });

    if (!plant) {
      return { error: 'Plant not found' };
    }

    if (!canModifyResource(user.role, plant.createdByUserId, user.id)) {
      return { error: 'You do not have permission to add media to this plant' };
    }

    const maxOrder = await prisma.plantMedia.findFirst({
      where: { plantId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    await prisma.plantMedia.create({
      data: {
        plantId,
        cloudinaryPublicId,
        cloudinaryUrl,
        caption: caption || null,
        order: (maxOrder?.order ?? -1) + 1,
      },
    });

    revalidatePath(`/dashboard/plants/${plantId}`);
    revalidatePath(`/dashboard/plants/${plantId}/edit`);
    return {};
  } catch (error) {
    console.error('Add plant media error:', error);
    return { error: 'Failed to add media' };
  }
}

export async function deletePlantMedia(mediaId: string): Promise<{ error?: string }> {
  const user = await requireAuth();

  try {
    const media = await prisma.plantMedia.findUnique({
      where: { id: mediaId },
      include: {
        plant: {
          select: { id: true, createdByUserId: true },
        },
      },
    });

    if (!media) {
      return { error: 'Media not found' };
    }

    if (!canModifyResource(user.role, media.plant.createdByUserId, user.id)) {
      return { error: 'You do not have permission to delete this media' };
    }

    await cloudinary.uploader.destroy(media.cloudinaryPublicId);

    await prisma.plantMedia.delete({
      where: { id: mediaId },
    });

    revalidatePath(`/dashboard/plants/${media.plantId}`);
    revalidatePath(`/dashboard/plants/${media.plantId}/edit`);
    return {};
  } catch (error) {
    console.error('Delete plant media error:', error);
    return { error: 'Failed to delete media' };
  }
}

export async function updatePlantMediaCaption(
  mediaId: string,
  caption: string
): Promise<{ error?: string }> {
  const user = await requireAuth();

  try {
    const media = await prisma.plantMedia.findUnique({
      where: { id: mediaId },
      include: {
        plant: {
          select: { id: true, createdByUserId: true },
        },
      },
    });

    if (!media) {
      return { error: 'Media not found' };
    }

    if (!canModifyResource(user.role, media.plant.createdByUserId, user.id)) {
      return { error: 'You do not have permission to update this media' };
    }

    await prisma.plantMedia.update({
      where: { id: mediaId },
      data: { caption: caption || null },
    });

    revalidatePath(`/dashboard/plants/${media.plantId}`);
    revalidatePath(`/dashboard/plants/${media.plantId}/edit`);
    return {};
  } catch (error) {
    console.error('Update plant media caption error:', error);
    return { error: 'Failed to update caption' };
  }
}
