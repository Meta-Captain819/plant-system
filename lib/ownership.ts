import 'server-only';
import { prisma } from '@/lib/prisma';

export async function validateSiteOwnership(siteId: string, userId: string): Promise<boolean> {
  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: { createdByUserId: true },
  });
  return site?.createdByUserId === userId;
}

export async function validateCategoryOwnership(categoryId: string, userId: string): Promise<boolean> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { createdByUserId: true },
  });
  return category?.createdByUserId === userId;
}

export async function validatePlantOwnership(plantId: string, userId: string): Promise<boolean> {
  const plant = await prisma.plant.findUnique({
    where: { id: plantId },
    select: { createdByUserId: true },
  });
  return plant?.createdByUserId === userId;
}
