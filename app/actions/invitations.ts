'use server';

import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/rbac';

export type InvitationFormState =
  | {
      errors?: {
        email?: string[];
      };
      message?: string;
      invitedUser?: {
        email: string;
        temporaryPassword: string;
      };
    }
  | undefined;

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function inviteEditor(
  _state: InvitationFormState,
  formData: FormData
): Promise<InvitationFormState> {
  let adminUserId: string;

  try {
    const admin = await requireAdmin();
    adminUserId = admin.id;
  } catch {
    return { message: 'Forbidden' };
  }

  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase();

  if (!email) {
    return {
      errors: {
        email: ['Email is required'],
      },
    };
  }

  if (!isValidEmail(email)) {
    return {
      errors: {
        email: ['Enter a valid email address'],
      },
    };
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return {
        errors: {
          email: ['A user with this email already exists'],
        },
      };
    }

    const temporaryPassword = crypto.randomBytes(18).toString('base64url');
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);

    await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email,
          password: passwordHash,
          role: 'EDITOR',
        },
        select: { id: true },
      });

      await tx.invitationAuditLog.create({
        data: {
          invitedEmail: email,
          invitedUserId: createdUser.id,
          invitedByUserId: adminUserId,
        },
      });
    });

    revalidatePath('/dashboard/invitations');

    return {
      message: 'Editor credentials generated',
      invitedUser: {
        email,
        temporaryPassword,
      },
    };
  } catch (error) {
    console.error('Invite editor error:', error);
    return { message: 'Failed to invite editor' };
  }
}
