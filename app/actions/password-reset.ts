'use server';

import { prisma } from '@/lib/prisma';
import { sendPasswordResetEmail } from '@/lib/email';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export type PasswordResetFormState = {
  errors?: {
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
  message?: string;
  success?: boolean;
} | undefined;

export async function requestPasswordReset(
  state: PasswordResetFormState,
  formData: FormData
): Promise<PasswordResetFormState> {
  const email = formData.get('email') as string;

  if (!email || !email.includes('@')) {
    return {
      errors: { email: ['Valid email is required'] },
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always return success to prevent email enumeration
    // but only send email if user exists
    if (user) {
      // Generate secure random token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

      // Token expires in 1 hour
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      // Delete any existing unused tokens for this user
      await prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
          used: false,
        },
      });

      // Create new reset token
      await prisma.passwordResetToken.create({
        data: {
          token: hashedToken,
          userId: user.id,
          expiresAt,
        },
      });

      // Send email with plain token (not hashed)
      await sendPasswordResetEmail(user.email, resetToken);
    }

    return {
      message: 'If an account exists with this email, you will receive a password reset link shortly.',
      success: true,
    };
  } catch (error) {
    console.error('Password reset request error:', error);
    return {
      message: 'An error occurred. Please try again later.',
      success: false,
    };
  }
}

export async function resetPassword(
  token: string,
  state: PasswordResetFormState,
  formData: FormData
): Promise<PasswordResetFormState> {
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  // Validation
  if (!password || password.length < 6) {
    return {
      errors: { password: ['Password must be at least 6 characters'] },
    };
  }

  if (password !== confirmPassword) {
    return {
      errors: { confirmPassword: ['Passwords do not match'] },
    };
  }

  if (!token) {
    return {
      message: 'Invalid or missing reset token',
      success: false,
    };
  }

  try {
    // Hash the token to compare with database
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Find valid token
    const resetToken = await prisma.passwordResetToken.findFirst({
      where: {
        token: hashedToken,
        used: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: true,
      },
    });

    if (!resetToken) {
      return {
        message: 'Invalid or expired reset token',
        success: false,
      };
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password and mark token as used
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: { password: hashedPassword },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { used: true },
      }),
    ]);

    return {
      message: 'Password reset successful. You can now log in with your new password.',
      success: true,
    };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      message: 'An error occurred. Please try again.',
      success: false,
    };
  }
}
