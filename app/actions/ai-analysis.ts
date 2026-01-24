'use server';

import { requireAuth } from '@/lib/rbac';
import { 
  getGeminiClient, 
  AI_FEATURE_ENABLED, 
  GEMINI_MODEL,
  AI_REQUEST_TIMEOUT_MS 
} from '@/lib/ai/ai-config';
import { buildAnalysisPrompt } from '@/lib/ai/ai-prompt';
import { 
  aiResponseSchema,
  countExtractedFields,
  getAIResponseJsonSchema,
  type AIResponse 
} from '@/lib/ai/ai-validation';
import { prepareImagesForAI } from '@/lib/ai/ai-cloudinary';
import { AIError, AIErrorType } from '@/lib/ai/ai-types';


async function callGeminiAPI(
  client: ReturnType<typeof getGeminiClient>,
  contentParts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }>
): Promise<AIResponse | null> {
  if (!client) return null;

  const response = await Promise.race([
    client.models.generateContent({
      model: GEMINI_MODEL,
      contents: contentParts,
      config: {
        temperature: 0.5,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
        responseJsonSchema: getAIResponseJsonSchema(),
      },
    }),
    new Promise<never>((_, reject) => 
      setTimeout(() => reject(new AIError(
        AIErrorType.TIMEOUT, 
        'AI request timed out'
      )), AI_REQUEST_TIMEOUT_MS)
    ),
  ]);

  if (!response.text) {
    return null;
  }

  try {
    const parsed = aiResponseSchema.parse(JSON.parse(response.text));
    return parsed;
  } catch (parseError) {
    return null;
  }
}


export type AIAnalysisResult = 
  | { success: true; data: Partial<AIResponse>; fieldsExtracted: number }
  | { success: false; error: string; errorType: AIErrorType };


export interface AIAnalysisInput {
  imageUrls: string[];
  maxImages?: number;
}


export async function analyzeImagesAndPopulateFields(
  input: AIAnalysisInput
): Promise<AIAnalysisResult> {
  try {
    // 1. Authenticate user
    const user = await requireAuth();

    // 2. Check feature flag
    if (!AI_FEATURE_ENABLED) {
      return {
        success: false,
        error: 'AI features are currently disabled',
        errorType: AIErrorType.SERVICE_UNAVAILABLE,
      };
    }

    // 3. Validate input
    if (!input.imageUrls || input.imageUrls.length === 0) {
      return {
        success: false,
        error: 'At least one image is required for analysis',
        errorType: AIErrorType.INVALID_CONFIGURATION,
      };
    }

    // 5. Get Gemini client
    const client = getGeminiClient();
    if (!client) {
      return {
        success: false,
        error: 'AI service is not available. Please try again later.',
        errorType: AIErrorType.SERVICE_UNAVAILABLE,
      };
    }

    // 6. Prepare images for AI (fetch and convert to base64)
    const maxImages = input.maxImages ?? 3;
    const images = await prepareImagesForAI(input.imageUrls, maxImages);
    if (images.length === 0) {
      return {
        success: false,
        error: 'Failed to load images for analysis',
        errorType: AIErrorType.API_ERROR,
      };
    }

    // 7. Build content parts: prompt first, then images
    const contentParts = [
      { text: buildAnalysisPrompt() },
      ...images.map((img) => ({
        inlineData: {
          mimeType: img.mimeType,
          data: img.base64,
        },
      })),
    ];

    const responseData = await callGeminiAPI(client, contentParts);
    
    if (!responseData) {
      return {
        success: false,
        error: 'AI returned an empty response. Please try again with different images.',
        errorType: AIErrorType.API_ERROR,
      };
    }

    // With structured outputs, the response is already validated by Gemini
    const validatedResponse = responseData;
    const fieldCount = countExtractedFields(validatedResponse);

    // Check if AI detected no plant in the images
    if (validatedResponse.species === 'not-found') {
      return {
        success: false,
        error: 'AI was unable to detect any plant in the uploaded images. Please ensure the images clearly show a plant and try again.',
        errorType: AIErrorType.FORMAT_VALIDATION_FAILED,
      };
    }

    return {
      success: true,
      data: validatedResponse,
      fieldsExtracted: fieldCount,
    };

  } catch (error) {
    // Handle known AI errors with user-friendly messages
console.error('AI Analysis Error Details:', {
      error: error,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      type: error instanceof AIError ? error.type : 'unknown',
    });

    if (error instanceof AIError) {
      let userFriendlyMessage = 'AI analysis failed. Please try again.';

      switch (error.type) {
        case AIErrorType.TIMEOUT:
          userFriendlyMessage = 'The analysis took too long to complete. Please try again with fewer or smaller images.';
          break;
        case AIErrorType.SERVICE_UNAVAILABLE:
          userFriendlyMessage = 'AI analysis is currently unavailable. Please try again later.';
          break;
        case AIErrorType.INVALID_CONFIGURATION:
          userFriendlyMessage = 'AI service is not properly configured. Please contact support.';
          break;
        case AIErrorType.API_ERROR:
          userFriendlyMessage = 'There was a problem with the AI service. Please try again later.';
          break;
        case AIErrorType.FORMAT_VALIDATION_FAILED:
          userFriendlyMessage = 'The AI response was invalid. Please try again.';
          break;
        default:
          userFriendlyMessage = 'An unexpected error occurred during analysis. Please try again.';
      }

      return {
        success: false,
        error: userFriendlyMessage,
        errorType: error.type,
      };
    }

    // Handle unknown errors
    return {
      success: false,
      error: 'An unexpected error occurred during analysis. Please try again.',
      errorType: AIErrorType.UNKNOWN,
    };
  }
}


export async function checkAIAvailability(): Promise<{
  available: boolean;
  reason?: string;
}> {
  try {
    await requireAuth();
    
    if (!AI_FEATURE_ENABLED) {
      return { available: false, reason: 'AI features are disabled' };
    }
    
    const client = getGeminiClient();
    if (!client) {
      return { available: false, reason: 'AI service not configured' };
    }
    
    return { available: true };
  } catch {
    return { available: false, reason: 'Authentication required' };
  }
}
