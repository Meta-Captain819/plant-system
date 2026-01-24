'use client';

import { useState, useEffect } from 'react';
import { checkAIAvailability } from '@/app/actions/ai-analysis';

type AIAnalysisButtonProps = {
  imageCount: number;
  onAnalyze: () => void;
  disabled?: boolean;
  analyzing?: boolean;
  analysisStage?: string;
};

export function AIAnalysisButton({
  imageCount,
  onAnalyze,
  disabled = false,
  analyzing = false,
  analysisStage,
}: AIAnalysisButtonProps) {
  const [available, setAvailable] = useState<boolean>(true);
  const [availabilityReason, setAvailabilityReason] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAIStatus() {
      try {
        const availabilityResult = await checkAIAvailability();
        
        setAvailable(availabilityResult.available);
        setAvailabilityReason(availabilityResult.reason);
      } catch (error) {
        console.error('Failed to load AI status:', error);
        setAvailable(false);
        setAvailabilityReason('Failed to check AI availability');
      } finally {
        setLoading(false);
      }
    }

    loadAIStatus();
  }, []);

  // Determine if button should be disabled
  const isDisabled =
    disabled ||
    analyzing ||
    imageCount < 2 ||
    !available ||
    loading;

  return (
    <div className="space-y-3">
      {/* Availability Warning */}
      {!loading && !available && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-2 text-sm text-yellow-800 dark:border-yellow-900/50 dark:bg-yellow-950/30 dark:text-yellow-200">
          <p className="font-medium">AI Analysis Unavailable</p>
          <p className="mt-1 text-xs">{availabilityReason}</p>
        </div>
      )}

      {/* Analysis Button */}
      <button
        type="button"
        onClick={onAnalyze}
        disabled={isDisabled}
        className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-green-300 bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-green-600 hover:to-emerald-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:from-green-500 disabled:hover:to-emerald-600 disabled:hover:shadow-sm dark:border-green-700"
      >
        {analyzing ? (
          <>
            {/* Animated spinner */}
            <svg
              className="h-5 w-5 animate-spin text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>{analysisStage || 'Analyzing images...'}</span>
          </>
        ) : (
          <>
            {/* AI Sparkle Icon */}
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
            <span>Analyze Images with AI</span>
          </>
        )}
      </button>

      {/* Help Text */}
      {!analyzing && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {imageCount < 2
            ? 'Upload at least 2 images to enable AI analysis'
            : `AI will analyze ${Math.min(imageCount, 3)} image${imageCount > 1 ? 's' : ''} and suggest field values`}
        </p>
      )}
    </div>
  );
}
