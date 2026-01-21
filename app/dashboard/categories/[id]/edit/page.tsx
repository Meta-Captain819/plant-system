import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, canModifyResource } from '@/lib/rbac';
import { EditCategoryForm } from './edit-form';

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    notFound();
  }

  if (!canModifyResource(user.role, category.createdByUserId, user.id)) {
    redirect('/dashboard/categories');
  }

  return <EditCategoryForm category={category} />;
}
