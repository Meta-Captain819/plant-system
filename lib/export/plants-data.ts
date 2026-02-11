import 'server-only';
import { prisma } from '@/lib/prisma';
import type { PlantExportRow } from './excel';

const BATCH_SIZE = 500;

const PLANT_EXPORT_SELECT = {
  id: true,
  plantId: true,
  species: true,
  zoneNumber: true,
  pitNumber: true,
  newSerialNumber: true,
  oldSerialNumber: true,
  gps: true,
  totalHeight: true,
  clearTrunkHeight: true,
  trunkDiameter: true,
  canopyDiameter: true,
  healthScore: true,
  vigor: true,
  crownCondition: true,
  pestDisease: true,
  mechanicalDamage: true,
  waterStress: true,
  soilCondition: true,
  riskRating: true,
  hazards: true,
  targets: true,
  immediateAction: true,
  recommendedActions: true,
  lastInspection: true,
  nextInspectionDue: true,
  site: { select: { name: true } },
  category: { select: { name: true } },
} as const;

type RawPlant = Awaited<
  ReturnType<typeof prisma.plant.findMany<{ select: typeof PLANT_EXPORT_SELECT }>>
>[number];

function toExportRow(plant: RawPlant): PlantExportRow {
  return {
    plantId: plant.plantId,
    species: plant.species,
    siteName: plant.site.name,
    categoryName: plant.category.name,
    zoneNumber: plant.zoneNumber,
    pitNumber: plant.pitNumber,
    newSerialNumber: plant.newSerialNumber,
    oldSerialNumber: plant.oldSerialNumber,
    gps: plant.gps,
    totalHeight: plant.totalHeight,
    clearTrunkHeight: plant.clearTrunkHeight,
    trunkDiameter: plant.trunkDiameter,
    canopyDiameter: plant.canopyDiameter,
    healthScore: plant.healthScore,
    vigor: plant.vigor,
    crownCondition: plant.crownCondition,
    pestDisease: plant.pestDisease,
    mechanicalDamage: plant.mechanicalDamage,
    waterStress: plant.waterStress,
    soilCondition: plant.soilCondition,
    riskRating: plant.riskRating,
    hazards: plant.hazards,
    targets: plant.targets,
    immediateAction: plant.immediateAction,
    recommendedActions: plant.recommendedActions,
    lastInspection: plant.lastInspection,
    nextInspectionDue: plant.nextInspectionDue,
  };
}

export async function fetchAllPlantsForExport(): Promise<PlantExportRow[]> {
  const startTime = Date.now();
  const rows: PlantExportRow[] = [];
  let cursor: string | undefined;
  let batchCount = 0;

  try {
    while (true) {
      const batch = await prisma.plant.findMany({
        select: PLANT_EXPORT_SELECT,
        orderBy: { createdAt: 'asc' },
        take: BATCH_SIZE,
        ...(cursor
          ? { skip: 1, cursor: { id: cursor } }
          : {}),
      });

      if (batch.length === 0) break;

      batchCount++;
      for (const plant of batch) {
        rows.push(toExportRow(plant));
      }

      cursor = batch[batch.length - 1].id;

      if (batch.length < BATCH_SIZE) break;
    }

    const duration = Date.now() - startTime;
    console.log(
      `[plants-data] Fetched ${rows.length} plants in ${batchCount} batches (${duration}ms)`,
    );

    return rows;
  } catch (error) {
    console.error('[plants-data] Failed to fetch plants for export:', error);
    throw new Error('Failed to fetch plant data from database');
  }
}

export async function getPlantExportCount(): Promise<number> {
  return prisma.plant.count();
}
