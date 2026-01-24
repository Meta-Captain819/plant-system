'use client';


import { useEffect, useState } from 'react';

type Stage = 'preparing' | 'analyzing' | 'extracting' | 'populating' | 'complete';

type AIAnalysisProgressProps = {
  currentStage: Stage;
  estimatedTimeSeconds?: number;
  onComplete?: () => void;
};

const STAGE_INFO: Record<
  Stage,
  { label: string; description: string; icon: string }
> = {
  preparing: {
    label: 'Preparing Images',
    description: 'Optimizing images for analysis...',
    icon: '📸',
  },
  analyzing: {
    label: 'Analyzing Plant',
    description: 'AI is examining plant characteristics...',
    icon: '🔍',
  },
  extracting: {
    label: 'Extracting Measurements',
    description: 'Validating and processing data...',
    icon: '📊',
  },
  populating: {
    label: 'Populating Fields',
    description: 'Applying suggestions to form...',
    icon: '✨',
  },
  complete: {
    label: 'Analysis Complete',
    description: 'Review and modify AI-suggested values',
    icon: '✅',
  },
};

const STAGE_ORDER: Stage[] = ['preparing', 'analyzing', 'extracting', 'populating', 'complete'];

export function AIAnalysisProgress({
  currentStage,
  estimatedTimeSeconds = 10,
  onComplete,
}: AIAnalysisProgressProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const currentIndex = STAGE_ORDER.indexOf(currentStage);
  const progress = ((currentIndex + 1) / STAGE_ORDER.length) * 100;

  useEffect(() => {
    if (currentStage === 'complete' && onComplete) {
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentStage, onComplete]);

  useEffect(() => {
    if (currentStage === 'complete') return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentStage]);

  const remainingSeconds = Math.max(0, estimatedTimeSeconds - elapsedSeconds);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-green-200 bg-white p-6 shadow-2xl dark:border-green-900/50 dark:bg-zinc-900">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-linear-to-br from-green-500 to-emerald-600 text-3xl">
            {STAGE_INFO[currentStage].icon}
          </div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {STAGE_INFO[currentStage].label}
          </h3>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {STAGE_INFO[currentStage].description}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="relative h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full bg-linear-to-r from-green-500 to-emerald-600 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            >
              {/* Animated shimmer effect */}
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-linear-to-r from-transparent via-white/30 to-transparent" />
            </div>
          </div>
          <div className="mt-2 flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>{Math.round(progress)}% complete</span>
            {remainingSeconds > 0 && currentStage !== 'complete' && (
              <span>~{remainingSeconds}s remaining</span>
            )}
          </div>
        </div>

        {/* Stage Indicators */}
        <div className="space-y-2">
          {STAGE_ORDER.map((stage, index) => {
            const isComplete = index < currentIndex;
            const isCurrent = stage === currentStage;

            return (
              <div
                key={stage}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                  isCurrent
                    ? 'bg-purple-50 dark:bg-purple-950/30'
                    : isComplete
                    ? 'bg-zinc-50 dark:bg-zinc-800/50'
                    : 'opacity-50'
                }`}
              >
                {/* Stage icon */}
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                    isComplete
                      ? 'bg-green-500 text-white'
                      : isCurrent
                      ? 'bg-green-200 text-white'
                      : 'bg-zinc-300 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-400'
                  }`}
                >
                  {isComplete ? (
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>

                {/* Stage label */}
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium ${
                      isCurrent
                        ? 'text-green-900 dark:text-green-100'
                        : isComplete
                        ? 'text-green-700 dark:text-green-300'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {STAGE_INFO[stage].label}
                  </p>
                </div>

                {/* Current stage spinner */}
                {isCurrent && stage !== 'complete' && (
                  <div className="h-4 w-4">
                    <svg
                      className="animate-spin text-green-600 dark:text-green-400"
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
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Additional info */}
        {currentStage === 'analyzing' && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-800 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-200">
            <p className="font-medium">💡 AI Analysis in Progress</p>
            <p className="mt-1 leading-relaxed">
              The AI is examining plant species, measurements, health conditions, and risk factors from your images.
            </p>
          </div>
        )}
      </div>

      {/* Add shimmer animation to global styles */}
      <style jsx>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
