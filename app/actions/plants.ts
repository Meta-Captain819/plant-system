'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, canModifyResource } from '@/lib/rbac';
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

export async function createPlant(
  state: PlantFormState,
  formData: FormData
): Promise<PlantFormState> {
  const user = await requireAuth();

  const rawData = {
    species: formData.get('species'),
    siteId: formData.get('siteId'),
    categoryId: formData.get('categoryId'),
    serialPrefixId: formData.get('serialPrefixId') || undefined,
    customSerialNumber: formData.get('customSerialNumber') || undefined,
    oldSerialNumber: formData.get('oldSerialNumber') || undefined,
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

    const createdPlant = await prisma.plant.create({
      data: {
        plantId,
        species: parsed.data.species,
        zoneNumber: parsed.data.zoneNumber,
        pitNumber: parsed.data.pitNumber,
        newSerialNumber,
        oldSerialNumber: parsed.data.oldSerialNumber?.trim() || null,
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

    revalidatePath('/dashboard/plants');
    revalidatePath(`/plants/${plantId}`);
    return { plantId: createdPlant.id };
  } catch (error) {
    console.error('Create plant error:', error);
    return { message: 'Failed to create plant' };
  }
}

export async function updatePlant(
  plantId: string,
  state: PlantFormState,
  formData: FormData
): Promise<PlantFormState> {
  const user = await requireAuth();

  const rawData = {
    species: formData.get('species'),
    zoneNumber: formData.get('zoneNumber'),
    pitNumber: formData.get('pitNumber'),
    serialPrefixId: formData.get('serialPrefixId') || undefined,
    customSerialNumber: formData.get('customSerialNumber') || undefined,
    oldSerialNumber: formData.get('oldSerialNumber') || undefined,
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

  try {
    const plant = await prisma.plant.findUnique({
      where: { id: plantId },
      select: { createdByUserId: true },
    });

    if (!plant) {
      return { message: 'Plant not found' };
    }

    if (!canModifyResource(user.role, plant.createdByUserId, user.id)) {
      return { message: 'You do not have permission to edit this plant' };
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

    let serialPrefixIdToUpdate: string | null = null;
    let newSerialNumberToUpdate: string | null = null;

    if (parsed.data.serialPrefixId) {
      const serialPrefix = await prisma.serialPrefix.findUnique({
        where: { id: parsed.data.serialPrefixId },
      });

      if (!serialPrefix) {
        return { errors: { serialPrefixId: ['Selected serial prefix does not exist'] } };
      }

      serialPrefixIdToUpdate = serialPrefix.id;

      if (parsed.data.customSerialNumber?.trim()) {
        newSerialNumberToUpdate = `${serialPrefix.prefix}-${parsed.data.customSerialNumber.trim()}`;
      } else {
        const existingPlant = await prisma.plant.findUnique({
          where: { id: plantId },
          select: { newSerialNumber: true, serialPrefixId: true },
        });

        if (existingPlant?.newSerialNumber && existingPlant.serialPrefixId === parsed.data.serialPrefixId) {
          newSerialNumberToUpdate = existingPlant.newSerialNumber;
        } else {
          const nextNumber = serialPrefix.lastNumber + 1;
          newSerialNumberToUpdate = `${serialPrefix.prefix}-${nextNumber.toString().padStart(5, '0')}`;
          
          await prisma.serialPrefix.update({
            where: { id: serialPrefix.id },
            data: { lastNumber: nextNumber },
          });
        }
      }
    }

    await prisma.plant.update({
      where: { id: plantId },
      data: {
        species: parsed.data.species,
        zoneNumber: parsed.data.zoneNumber,
        pitNumber: parsed.data.pitNumber,
        newSerialNumber: newSerialNumberToUpdate,
        oldSerialNumber: parsed.data.oldSerialNumber?.trim() || null,
        serialPrefixId: serialPrefixIdToUpdate,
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
      },
    });

    const updatedPlant = await prisma.plant.findUnique({
      where: { id: plantId },
      select: { plantId: true },
    });

    revalidatePath('/dashboard/plants');
    revalidatePath(`/dashboard/plants/${plantId}/edit`);
    if (updatedPlant) {
      revalidatePath(`/plants/${updatedPlant.plantId}`);
    }
  } catch (error) {
    console.error('Update plant error:', error);
    return { message: 'Failed to update plant' };
  }

  redirect('/dashboard/plants');
}

export async function deletePlant(plantId: string): Promise<{ error?: string }> {
  const user = await requireAuth();

  try {
    const plant = await prisma.plant.findUnique({
      where: { id: plantId },
      select: { createdByUserId: true },
    });

    if (!plant) {
      return { error: 'Plant not found' };
    }

    if (!canModifyResource(user.role, plant.createdByUserId, user.id)) {
      return { error: 'You do not have permission to delete this plant' };
    }

    const plantToDelete = await prisma.plant.findUnique({
      where: { id: plantId },
      select: { plantId: true },
    });

    await prisma.plant.delete({
      where: { id: plantId },
    });

    revalidatePath('/dashboard/plants');
    if (plantToDelete) {
      revalidatePath(`/plants/${plantToDelete.plantId}`);
    }
    return {};
  } catch (error) {
    console.error('Delete plant error:', error);
    return { error: 'Failed to delete plant' };
  }
}
