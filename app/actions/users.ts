'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin } from '@/lib/rbac';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export type UserFormState = {
  errors?: {
    email?: string[];
    password?: string[];
    currentPassword?: string[];
    newPassword?: string[];
    confirmPassword?: string[];
  };
  message?: string;
  success?: boolean;
} | undefined;

export async function changeOwnPassword(
  state: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  const user = await requireAuth();

  const currentPassword = formData.get('currentPassword') as string;
  const newPassword = formData.get('newPassword') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  // Validation
  if (!currentPassword || currentPassword.length < 1) {
    return {
      errors: { currentPassword: ['Current password is required'] },
    };
  }

  if (!newPassword || newPassword.length < 6) {
    return {
      errors: { newPassword: ['New password must be at least 6 characters'] },
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      errors: { confirmPassword: ['Passwords do not match'] },
    };
  }

  try {
    // Verify current password
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { password: true },
    });

    if (!dbUser) {
      return { message: 'User not found', success: false };
    }

    const isValidPassword = await bcrypt.compare(currentPassword, dbUser.password);
    if (!isValidPassword) {
      return {
        errors: { currentPassword: ['Current password is incorrect'] },
      };
    }

    // Hash and update new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    revalidatePath('/dashboard/profile');
    return {
      message: 'Password changed successfully',
      success: true,
    };
  } catch (error) {
    console.error('Change password error:', error);
    return {
      message: 'Failed to change password',
      success: false,
    };
  }
}

export async function updateUserByAdmin(
  userId: string,
  state: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  await requireAdmin();

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const role = formData.get('role') as string;

  // Validation
  const errors: Record<string, string[]> = {};

  if (!email || !email.includes('@')) {
    errors.email = ['Valid email is required'];
  }

  if (password && password.length < 6) {
    errors.password = ['Password must be at least 6 characters'];
  }

  if (!['ADMIN', 'EDITOR', 'VIEWER'].includes(role)) {
    return { message: 'Invalid role', success: false };
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    // Check if email is taken by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email.toLowerCase(),
        NOT: { id: userId },
      },
    });

    if (existingUser) {
      return {
        errors: { email: ['Email is already in use'] },
      };
    }

    // Build update data
    const updateData: {
      email: string;
      role: 'ADMIN' | 'EDITOR' | 'VIEWER';
      password?: string;
    } = {
      email: email.toLowerCase(),
      role: role as 'ADMIN' | 'EDITOR' | 'VIEWER',
    };

    // Only update password if provided
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    revalidatePath('/dashboard/users');
    return {
      message: 'User updated successfully',
      success: true,
    };
  } catch (error) {
    console.error('Update user error:', error);
    return {
      message: 'Failed to update user',
      success: false,
    };
  }
}

export async function deleteUserByAdmin(userId: string): Promise<{ success: boolean; message: string }> {
  await requireAdmin();

  try {
    const session = await getServerSession(authOptions);
    
    // Prevent self-deletion
    if (session?.user?.id === userId) {
      return {
        success: false,
        message: 'You cannot delete your own account',
      };
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    revalidatePath('/dashboard/users');
    return {
      success: true,
      message: 'User deleted successfully',
    };
  } catch (error) {
    console.error('Delete user error:', error);
    return {
      success: false,
      message: 'Failed to delete user',
    };
  }
}

export async function resetUserPasswordByAdmin(
  userId: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  await requireAdmin();

  if (!newPassword || newPassword.length < 6) {
    return {
      success: false,
      message: 'Password must be at least 6 characters',
    };
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    revalidatePath('/dashboard/users');
    return {
      success: true,
      message: 'Password reset successfully',
    };
  } catch (error) {
    console.error('Reset password error:', error);
    return {
      success: false,
      message: 'Failed to reset password',
    };
  }
}
