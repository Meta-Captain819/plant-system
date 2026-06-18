
import { GoogleGenAI } from '@google/genai';

export const AI_FEATURE_ENABLED = process.env.AI_FEATURE_ENABLED === 'true';

export const GEMINI_MODEL = 'gemini-3.1-flash-lite' as const;

export const AI_REQUEST_TIMEOUT_MS = 60000; 

function initializeGeminiClient(): GoogleGenAI | null {
  if (!AI_FEATURE_ENABLED) {
    return null;
  }

  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  
  if (!apiKey) {
    return null;
  }

  try {
    return new GoogleGenAI({ apiKey });
  } catch (error) {
    return null;
  }
}

let geminiClient: GoogleGenAI | null = null;


export function getGeminiClient(): GoogleGenAI | null {
  if (geminiClient === null) {
    geminiClient = initializeGeminiClient();
  }
  return geminiClient;
}
