
import { useState, useCallback } from 'react';
import type { AIResponse } from '@/lib/ai/ai-validation';

export type AIPopulatedFields = Partial<Record<keyof AIResponse, boolean>>;

export function useAIPopulatedFields() {
  const [aiPopulatedFields, setAIPopulatedFields] = useState<AIPopulatedFields>({});

  
  const markFieldsAsAI = useCallback((fields: Partial<AIResponse>) => {
    const fieldMap: AIPopulatedFields = {};
    
    Object.keys(fields).forEach((key) => {
      fieldMap[key as keyof AIResponse] = true;
    });
    
    setAIPopulatedFields(fieldMap);
  }, []);

 
  const isAIPopulated = useCallback(
    (fieldName: keyof AIResponse) => {
      return aiPopulatedFields[fieldName] === true;
    },
    [aiPopulatedFields]
  );

 
  const clearAIIndicator = useCallback((fieldName: keyof AIResponse) => {
    setAIPopulatedFields((prev) => ({
      ...prev,
      [fieldName]: false,
    }));
  }, []);

 
  const clearAllAIFields = useCallback(() => {
    setAIPopulatedFields({});
  }, []);


  const aiFieldCount = Object.values(aiPopulatedFields).filter(Boolean).length;

  return {
    aiPopulatedFields,
    markFieldsAsAI,
    isAIPopulated,
    clearAIIndicator,
    clearAllAIFields,
    aiFieldCount,
  };
}

export function getAIFieldClasses(isAIPop: boolean, baseClasses: string): string {
  if (!isAIPop) return baseClasses;

  return `${baseClasses} bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-700 ring-green-500`;
}


export function AIFieldIndicator({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className="absolute right-2 top-1/2 -translate-y-1/2" title="AI-suggested value">
      <svg
        className="h-4 w-4 text-green-600 dark:text-green-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    </div>
  );
}
