import 'server-only';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export type Role = 'ADMIN' | 'EDITOR' | 'VIEWER';

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/login');
  }
  return session.user;
}

export async function requireRole(allowedRoles: Role[]) {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new Error('Forbidden');
  }
  return user;
}

export async function requireAdmin() {
  return requireRole(['ADMIN']);
}

export function isAdmin(role: Role): boolean {
  return role === 'ADMIN';
}

export function isEditor(role: Role): boolean {
  return role === 'EDITOR';
}

export function isViewer(role: Role): boolean {
  return role === 'VIEWER';
}

export function canModifyResource(userRole: Role, resourceOwnerId: string, userId: string): boolean {
  // Only admins can modify resources, editors cannot modify anything
  return isAdmin(userRole);
}

export function canBulkEdit(userRole: Role): boolean {
  return isAdmin(userRole) || isEditor(userRole);
}
