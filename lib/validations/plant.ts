import { z } from 'zod';

export const plantSchema = z.object({
  species: z.string().min(2, 'Species must be at least 2 characters'),
  zoneNumber: z.string().min(1, 'Zone Number is required'),
  pitNumber: z.string().min(1, 'Pit Number is required'),
  serialPrefixId: z.string().optional(),
  customSerialNumber: z.string().optional(),
  verificationNumber: z.string().optional(),
  status: z.enum(['Trenched', 'Insite', 'Missing', 'Transplanted']).optional(),
  siteId: z.string().min(1, 'Site is required'),
  categoryId: z.string().min(1, 'Category is required'),
  gps: z
    .string()
    .optional()
    .refine(
      (value) => {
        if (!value || value.trim() === '') return true; // Allow empty/optional
        const parts = value.split(',');
        if (parts.length !== 2) {
          return false;
        }
        const lat = Number(parts[0]?.trim());
        const lng = Number(parts[1]?.trim());
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          return false;
        }
        return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
      },
      'GPS must be in "latitude, longitude" format or left empty'
    ),
  totalHeight: z.coerce.number().min(0, 'Total height must be positive'),
  clearTrunkHeight: z.coerce.number().min(0, 'Clear trunk height must be positive'),
  trunkDiameter: z.coerce.number().min(0, 'Trunk diameter must be positive'),
  canopyDiameter: z.coerce.number().min(0, 'Canopy diameter must be positive'),
  healthScore: z.coerce.number().int().min(1).max(5, 'Health score must be 1-5'),
  vigor: z.enum(['Low', 'Medium', 'High'], 'Vigor is required'),
  crownCondition: z.enum(['Poor', 'Fair', 'Good', 'Excellent'], 'Crown condition is required'),
  pestDisease: z.enum(['None', 'Suspected', 'Confirmed'], 'Pest/Disease status is required'),
  mechanicalDamage: z.enum(['None', 'Minor', 'Moderate', 'Severe'], 'Mechanical damage is required'),
  waterStress: z.enum(['None', 'Mild', 'Moderate', 'Severe'], 'Water stress is required'),
  soilCondition: z.enum(['Good', 'Compacted', 'Poor', 'Waterlogged'], 'Soil condition is required'),
  riskRating: z.enum(['None', 'Low', 'Medium', 'High', 'Critical'], 'Risk rating is required'),
  hazards: z.string().min(1, 'Hazards description is required'),
  targets: z.string().min(1, 'Targets description is required'),
  immediateAction: z.coerce.boolean(),
  recommendedActions: z.string().min(1, 'Recommended actions are required'),
  lastInspection: z.coerce.date({ message: 'Last inspection date is required' }),
  nextInspectionDue: z.coerce.date({ message: 'Next inspection date is required' }),
});

export type PlantInput = z.infer<typeof plantSchema>;
