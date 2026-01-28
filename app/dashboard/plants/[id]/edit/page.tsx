import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin } from '@/lib/rbac';
import { EditPlantForm } from '../../../../components/edit-form';
import { ImageUpload } from '@/app/components/image-upload';
import { PlantMediaGallery } from '../../../../components/media-gallery';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditPlantPage({ params }: Props) {
  const user = await requireAuth();
  const { id } = await params;

  const [plant, sites, categories, serialPrefixes, media] = await Promise.all([
    prisma.plant.findUnique({
      where: { id },
    }),
    prisma.site.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true, createdAt: true, updatedAt: true, createdByUserId: true },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true, createdAt: true, updatedAt: true, createdByUserId: true },
    }),
    prisma.serialPrefix.findMany({
      orderBy: { prefix: 'asc' },
      select: { id: true, prefix: true, description: true, lastNumber: true, createdAt: true, updatedAt: true, createdByUserId: true },
    }),
    prisma.plantMedia.findMany({
      where: { plantId: id },
      orderBy: { order: 'asc' },
    }),
  ]);

  if (!plant) {
    notFound();
  }

  const canEdit = isAdmin(user.role) || plant.createdByUserId === user.id;

  if (!canEdit) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto w-full max-w-4xl space-y-8">
        <div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Editing Plant
          </p>
          <h1 className="text-4xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
            {plant.plantId}
          </h1>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <EditPlantForm plant={plant} sites={sites} categories={categories} serialPrefixes={serialPrefixes} />
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Plant Images
          </h2>
          <PlantMediaGallery media={media} />
          <div className="mt-6">
            <ImageUpload plantId={plant.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
