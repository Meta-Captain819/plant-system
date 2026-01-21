'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, canModifyResource } from '@/lib/rbac';

export type SiteFormState = {
  errors?: {
    name?: string[];
    description?: string[];
  };
  message?: string;
} | undefined;

export async function createSite(
  state: SiteFormState,
  formData: FormData
): Promise<SiteFormState> {
  const user = await requireAuth();

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;

  if (!name || name.trim().length < 2) {
    return {
      errors: {
        name: ['Name must be at least 2 characters long'],
      },
    };
  }

  try {
    await prisma.site.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        createdByUserId: user.id,
      },
    });

    revalidatePath('/dashboard/sites');
  } catch (error) {
    console.error('Create site error:', error);
    return {
      message: 'Failed to create site',
    };
  }

  redirect('/dashboard/sites');
}

export async function updateSite(
  siteId: string,
  state: SiteFormState,
  formData: FormData
): Promise<SiteFormState> {
  const user = await requireAuth();

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;

  if (!name || name.trim().length < 2) {
    return {
      errors: {
        name: ['Name must be at least 2 characters long'],
      },
    };
  }

  try {
    const site = await prisma.site.findUnique({
      where: { id: siteId },
      select: { createdByUserId: true },
    });

    if (!site) {
      return { message: 'Site not found' };
    }

    if (!canModifyResource(user.role, site.createdByUserId, user.id)) {
      return { message: 'Forbidden' };
    }

    await prisma.site.update({
      where: { id: siteId },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
      },
    });

    revalidatePath('/dashboard/sites');
    revalidatePath(`/dashboard/sites/${siteId}/edit`);
  } catch (error) {
    console.error('Update site error:', error);
    return {
      message: 'Failed to update site',
    };
  }

  redirect('/dashboard/sites');
}

export async function deleteSite(siteId: string): Promise<void> {
  const user = await requireAuth();

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: { createdByUserId: true },
  });

  if (!site) {
    throw new Error('Site not found');
  }

  if (!canModifyResource(user.role, site.createdByUserId, user.id)) {
    throw new Error('Forbidden');
  }

  await prisma.site.delete({
    where: { id: siteId },
  });

  revalidatePath('/dashboard/sites');
}
