'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, canModifyResource } from '@/lib/rbac';

export type CategoryFormState = {
  errors?: {
    name?: string[];
    description?: string[];
  };
  message?: string;
} | undefined;

export async function createCategory(
  state: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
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
    await prisma.category.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        createdByUserId: user.id,
      },
    });

    revalidatePath('/dashboard/categories');
  } catch (error) {
    console.error('Create category error:', error);
    return {
      message: 'Failed to create category',
    };
  }

  redirect('/dashboard/categories');
}

export async function updateCategory(
  categoryId: string,
  state: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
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
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { createdByUserId: true },
    });

    if (!category) {
      return { message: 'Category not found' };
    }

    if (!canModifyResource(user.role, category.createdByUserId, user.id)) {
      return { message: 'Forbidden' };
    }

    await prisma.category.update({
      where: { id: categoryId },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
      },
    });

    revalidatePath('/dashboard/categories');
    revalidatePath(`/dashboard/categories/${categoryId}/edit`);
  } catch (error) {
    console.error('Update category error:', error);
    return {
      message: 'Failed to update category',
    };
  }

  redirect('/dashboard/categories');
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const user = await requireAuth();

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { createdByUserId: true },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  if (!canModifyResource(user.role, category.createdByUserId, user.id)) {
    throw new Error('Forbidden');
  }

  await prisma.category.delete({
    where: { id: categoryId },
  });

  revalidatePath('/dashboard/categories');
}
