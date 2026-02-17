
import { z } from 'zod/v4';


const vigorEnum = z.enum(['Low', 'Medium', 'High']).nullable();
const crownConditionEnum = z.enum(['Poor', 'Fair', 'Good', 'Excellent']).nullable();
const pestDiseaseEnum = z.enum(['None', 'Suspected', 'Confirmed']).nullable();
const mechanicalDamageEnum = z.enum(['None', 'Minor', 'Moderate', 'Severe']).nullable();
const waterStressEnum = z.enum(['None', 'Mild', 'Moderate', 'Severe']).nullable();
const soilConditionEnum = z.enum(['Good', 'Compacted', 'Poor', 'Waterlogged']).nullable();
const riskRatingEnum = z.enum(['None', 'Low', 'Medium', 'High', 'Critical']).nullable();
const plantStatusEnum = z.enum(['Trenched', 'Insite', 'Missing', 'Transplanted']).nullable();

const positiveNumberOrNull = z.number().min(0).nullable();


const healthScoreSchema = z.number().int().min(1).max(5).nullable();

export const aiResponseSchema = z.object({
  species: z.string().refine(val => val === 'not-found' || val.length >= 1, {
    message: 'Species name is required or "not-found" if no plant detected'
  }),
  
  totalHeight: positiveNumberOrNull,
  clearTrunkHeight: positiveNumberOrNull,
  trunkDiameter: positiveNumberOrNull,
  canopyDiameter: positiveNumberOrNull,
  
  // Health assessment
  healthScore: healthScoreSchema,
  
  // Condition assessments (exact enum values)
  vigor: vigorEnum,
  crownCondition: crownConditionEnum,
  pestDisease: pestDiseaseEnum,
  mechanicalDamage: mechanicalDamageEnum,
  waterStress: waterStressEnum,
  soilCondition: soilConditionEnum,
  
  // Risk assessment
  riskRating: riskRatingEnum,
  hazards: z.string().nullable(),
  targets: z.string().nullable(),
  recommendedActions: z.string().nullable(),
  
  // Plant status
  status: plantStatusEnum,
}).strict(); 


export type AIResponse = z.infer<typeof aiResponseSchema>;

export function getAIResponseJsonSchema() {
  return z.toJSONSchema(aiResponseSchema);
}


export type AIValidationResult = 
  | { success: true; data: AIResponse }
  | { success: false; error: string; details?: z.ZodError };


export function validateAIResponse(response: unknown): AIValidationResult {
  try {
    const data = aiResponseSchema.parse(response);
    return { success: true, data };
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Build human-readable error message
      const issues = error.issues.map(issue => 
        `${issue.path.join('.')}: ${issue.message}`
      ).join('; ');
      
      return { 
        success: false, 
        error: `AI response validation failed: ${issues}`,
        details: error 
      };
    }
    
    return { 
      success: false, 
      error: 'Unknown validation error' 
    };
  }
}

export function parseAndValidateAIResponse(jsonString: string): AIValidationResult {
  let cleanedJson = jsonString.trim();
  
  if (cleanedJson.startsWith('```json')) {
    cleanedJson = cleanedJson.slice(7);
  } else if (cleanedJson.startsWith('```')) {
    cleanedJson = cleanedJson.slice(3);
  }
  if (cleanedJson.endsWith('```')) {
    cleanedJson = cleanedJson.slice(0, -3);
  }
  cleanedJson = cleanedJson.trim();
  
  // Parse JSON
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch {
    return { 
      success: false, 
      error: 'Failed to parse AI response as JSON' 
    };
  }
  
  // Validate against schema
  return validateAIResponse(parsed);
}

export function extractNonNullFields(response: AIResponse): Partial<AIResponse> {
  const result: Partial<AIResponse> = {};
  
  for (const [key, value] of Object.entries(response)) {
    if (value !== null) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  
  return result;
}

export function countExtractedFields(response: AIResponse): number {
  return Object.values(response).filter(v => v !== null).length;
}
