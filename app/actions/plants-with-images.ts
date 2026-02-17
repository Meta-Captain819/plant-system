'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/rbac';
import { plantSchema } from '@/lib/validations/plant';
import type { PlantFormState } from '@/types/plants';

async function generateUniquePlantId(): Promise<string> {
  const maxAttempts = 10;
  
  for (let i = 0; i < maxAttempts; i++) {
    const randomNum = Math.floor(Math.random() * 100000);
    const plantId = `PLT-${randomNum.toString().padStart(5, '0')}`;
    
    const existing = await prisma.plant.findUnique({
      where: { plantId },
      select: { id: true },
    });
    
    if (!existing) {
      return plantId;
    }
  }
  
  const timestamp = Date.now().toString().slice(-5);
  return `PLT-${timestamp}`;
}

export async function createPlantWithImages(
  formData: FormData,
  images: { publicId: string; url: string }[]
): Promise<PlantFormState> {
  const user = await requireAuth();

  const rawData = {
    species: formData.get('species'),
    zoneNumber: formData.get('zoneNumber'),
    pitNumber: formData.get('pitNumber'),
    serialPrefixId: formData.get('serialPrefixId') || undefined,
    customSerialNumber: formData.get('customSerialNumber') || undefined,
    verificationNumber: formData.get('verificationNumber') || undefined,
    status: formData.get('status') || undefined,
    siteId: formData.get('siteId'),
    categoryId: formData.get('categoryId'),
    gps: formData.get('gps'),
    totalHeight: formData.get('totalHeight'),
    clearTrunkHeight: formData.get('clearTrunkHeight'),
    trunkDiameter: formData.get('trunkDiameter'),
    canopyDiameter: formData.get('canopyDiameter'),
    healthScore: formData.get('healthScore'),
    vigor: formData.get('vigor'),
    crownCondition: formData.get('crownCondition'),
    pestDisease: formData.get('pestDisease'),
    mechanicalDamage: formData.get('mechanicalDamage'),
    waterStress: formData.get('waterStress'),
    soilCondition: formData.get('soilCondition'),
    riskRating: formData.get('riskRating'),
    hazards: formData.get('hazards'),
    targets: formData.get('targets'),
    immediateAction: formData.get('immediateAction') === 'true',
    recommendedActions: formData.get('recommendedActions'),
    lastInspection: formData.get('lastInspection'),
    nextInspectionDue: formData.get('nextInspectionDue'),
  };

  const parsed = plantSchema.safeParse(rawData);

  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as string;
      if (!errors[key]) {
        errors[key] = [];
      }
      errors[key].push(issue.message);
    }
    return { errors };
  }

  const site = await prisma.site.findUnique({
    where: { id: parsed.data.siteId },
    select: { id: true },
  });

  if (!site) {
    return { errors: { siteId: ['Selected site does not exist'] } };
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true },
  });

  if (!category) {
    return { errors: { categoryId: ['Selected category does not exist'] } };
  }

  let serialPrefixId: string | null = null;
  let newSerialNumber: string | null = null;

  if (parsed.data.serialPrefixId) {
    const serialPrefix = await prisma.serialPrefix.findUnique({
      where: { id: parsed.data.serialPrefixId },
    });

    if (!serialPrefix) {
      return { errors: { serialPrefixId: ['Selected serial prefix does not exist'] } };
    }

    serialPrefixId = serialPrefix.id;

    if (parsed.data.customSerialNumber?.trim()) {
      newSerialNumber = `${serialPrefix.prefix}-${parsed.data.customSerialNumber.trim()}`;
    } else {
      const nextNumber = serialPrefix.lastNumber + 1;
      newSerialNumber = `${serialPrefix.prefix}-${nextNumber.toString().padStart(5, '0')}`;
      
      await prisma.serialPrefix.update({
        where: { id: serialPrefix.id },
        data: { lastNumber: nextNumber },
      });
    }
  }

  try {
    const plantId = await generateUniquePlantId();

    // Use transaction to ensure atomicity - plant only created if images are saved
    const createdPlant = await prisma.$transaction(async (tx) => {
      const plant = await tx.plant.create({
        data: {
          plantId,
          species: parsed.data.species,
          zoneNumber: parsed.data.zoneNumber,
          pitNumber: parsed.data.pitNumber,
          newSerialNumber,
          verificationNumber: parsed.data.verificationNumber?.trim() || null,
          status: parsed.data.status || null,
          serialPrefixId,
          siteId: parsed.data.siteId,
          categoryId: parsed.data.categoryId,
          gps: parsed.data.gps,
          totalHeight: parsed.data.totalHeight,
          clearTrunkHeight: parsed.data.clearTrunkHeight,
          trunkDiameter: parsed.data.trunkDiameter,
          canopyDiameter: parsed.data.canopyDiameter,
          healthScore: parsed.data.healthScore,
          vigor: parsed.data.vigor,
          crownCondition: parsed.data.crownCondition,
          pestDisease: parsed.data.pestDisease,
          mechanicalDamage: parsed.data.mechanicalDamage,
          waterStress: parsed.data.waterStress,
          soilCondition: parsed.data.soilCondition,
          riskRating: parsed.data.riskRating,
          hazards: parsed.data.hazards,
          targets: parsed.data.targets,
          immediateAction: parsed.data.immediateAction,
          recommendedActions: parsed.data.recommendedActions,
          lastInspection: parsed.data.lastInspection,
          nextInspectionDue: parsed.data.nextInspectionDue,
          createdByUserId: user.id,
        },
      });

      // Add all images in the same transaction
      if (images.length > 0) {
        await tx.plantMedia.createMany({
          data: images.map((img, index) => ({
            plantId: plant.id,
            cloudinaryPublicId: img.publicId,
            cloudinaryUrl: img.url,
            caption: null,
            order: index,
          })),
        });
      }

      return plant;
    });

    revalidatePath('/dashboard/plants');
    return { plantId: createdPlant.id };
  } catch (error) {
    console.error('Create plant with images error:', error);
    return { message: 'Failed to create plant. Please try again.' };
  }
}
