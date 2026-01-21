import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, canModifyResource } from '@/lib/rbac';
import { EditSiteForm } from './edit-form';

export default async function EditSitePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const site = await prisma.site.findUnique({
    where: { id },
  });

  if (!site) {
    notFound();
  }

  if (!canModifyResource(user.role, site.createdByUserId, user.id)) {
    redirect('/dashboard/sites');
  }

  return <EditSiteForm site={site} />;
}
