import 'server-only';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';
import type { PlantExportRow } from './excel';

const BATCH_SIZE = 500;

const PLANT_EXPORT_SELECT = {
  id: true,
  plantId: true,
  species: true,
  zoneNumber: true,
  pitNumber: true,
  newSerialNumber: true,
  verificationNumber: true,
  status: true,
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
    verificationNumber: plant.verificationNumber,
    status: plant.status,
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
  return fetchPlantsForExport({});
}

export async function getPlantExportCount(): Promise<number> {
  return prisma.plant.count();
}

export interface PlantExportFilters {
  search?: string;
  siteId?: string;
  categoryId?: string;
  serialPrefixId?: string;
  plantIds?: string[];
}

function buildWhereClause(filters: PlantExportFilters): Prisma.PlantWhereInput {
  const where: Prisma.PlantWhereInput = {};

  if (filters.plantIds && filters.plantIds.length > 0) {
    where.id = { in: filters.plantIds };
    return where;
  }

  if (filters.search) {
    where.OR = [
      { plantId: { contains: filters.search, mode: 'insensitive' } },
      { species: { contains: filters.search, mode: 'insensitive' } },
      { verificationNumber: { contains: filters.search, mode: 'insensitive' } },
      { newSerialNumber: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.siteId) {
    where.siteId = filters.siteId;
  }

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters.serialPrefixId) {
    where.serialPrefixId = filters.serialPrefixId;
  }

  return where;
}

export async function fetchPlantsForExport(
  filters: PlantExportFilters = {},
): Promise<PlantExportRow[]> {
  const startTime = Date.now();
  const rows: PlantExportRow[] = [];
  const where = buildWhereClause(filters);

  let cursor: string | undefined;
  let batchCount = 0;

  try {
    while (true) {
      const batch = await prisma.plant.findMany({
        where,
        select: PLANT_EXPORT_SELECT,
        orderBy: { createdAt: 'asc' },
        take: BATCH_SIZE,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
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
    const filterDesc = filters.plantIds
      ? `${filters.plantIds.length} selected plants`
      : Object.keys(filters).length > 0
      ? 'filtered plants'
      : 'all plants';

    return rows;
  } catch (error) {
    console.error('[plants-data] Failed to fetch plants for export:', error);
    throw new Error('Failed to fetch plant data from database');
  }
}
