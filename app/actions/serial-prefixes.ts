'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, canModifyResource } from '@/lib/rbac';

export type SerialPrefixFormState = {
  errors?: {
    prefix?: string[];
    description?: string[];
  };
  message?: string;
} | undefined;

export async function createSerialPrefix(
  state: SerialPrefixFormState,
  formData: FormData
): Promise<SerialPrefixFormState> {
  const user = await requireAuth();

  const prefix = formData.get('prefix') as string;
  const description = formData.get('description') as string;

  if (!prefix || prefix.trim().length < 1) {
    return {
      errors: {
        prefix: ['Prefix is required'],
      },
    };
  }

  const normalizedPrefix = prefix.trim().toUpperCase();

  if (!/^[A-Z0-9]+$/.test(normalizedPrefix)) {
    return {
      errors: {
        prefix: ['Prefix must contain only letters and numbers'],
      },
    };
  }

  try {
    const existing = await prisma.serialPrefix.findUnique({
      where: { prefix: normalizedPrefix },
    });

    if (existing) {
      return {
        errors: {
          prefix: ['This prefix already exists'],
        },
      };
    }

    await prisma.serialPrefix.create({
      data: {
        prefix: normalizedPrefix,
        description: description?.trim() || null,
        createdByUserId: user.id,
      },
    });

    revalidatePath('/dashboard/serial-prefixes');
  } catch (error) {
    console.error('Create serial prefix error:', error);
    return {
      message: 'Failed to create serial prefix',
    };
  }

  redirect('/dashboard/serial-prefixes');
}

export async function updateSerialPrefix(
  prefixId: string,
  state: SerialPrefixFormState,
  formData: FormData
): Promise<SerialPrefixFormState> {
  const user = await requireAuth();

  const prefix = formData.get('prefix') as string;
  const description = formData.get('description') as string;

  if (!prefix || prefix.trim().length < 1) {
    return {
      errors: {
        prefix: ['Prefix is required'],
      },
    };
  }

  const normalizedPrefix = prefix.trim().toUpperCase();

  if (!/^[A-Z0-9]+$/.test(normalizedPrefix)) {
    return {
      errors: {
        prefix: ['Prefix must contain only letters and numbers'],
      },
    };
  }

  try {
    const serialPrefix = await prisma.serialPrefix.findUnique({
      where: { id: prefixId },
      select: { createdByUserId: true, prefix: true },
    });

    if (!serialPrefix) {
      return { message: 'Serial prefix not found' };
    }

    if (!canModifyResource(user.role, serialPrefix.createdByUserId, user.id)) {
      return { message: 'Forbidden' };
    }

    if (normalizedPrefix !== serialPrefix.prefix) {
      const existing = await prisma.serialPrefix.findUnique({
        where: { prefix: normalizedPrefix },
      });

      if (existing) {
        return {
          errors: {
            prefix: ['This prefix already exists'],
          },
        };
      }
    }

    await prisma.serialPrefix.update({
      where: { id: prefixId },
      data: {
        prefix: normalizedPrefix,
        description: description?.trim() || null,
      },
    });

    revalidatePath('/dashboard/serial-prefixes');
    revalidatePath(`/dashboard/serial-prefixes/${prefixId}/edit`);
  } catch (error) {
    console.error('Update serial prefix error:', error);
    return {
      message: 'Failed to update serial prefix',
    };
  }

  redirect('/dashboard/serial-prefixes');
}

export async function deleteSerialPrefix(prefixId: string): Promise<void> {
  const user = await requireAuth();

  const serialPrefix = await prisma.serialPrefix.findUnique({
    where: { id: prefixId },
    select: { createdByUserId: true },
  });

  if (!serialPrefix) {
    throw new Error('Serial prefix not found');
  }

  if (!canModifyResource(user.role, serialPrefix.createdByUserId, user.id)) {
    throw new Error('Forbidden');
  }

  await prisma.serialPrefix.delete({
    where: { id: prefixId },
  });

  revalidatePath('/dashboard/serial-prefixes');
}
