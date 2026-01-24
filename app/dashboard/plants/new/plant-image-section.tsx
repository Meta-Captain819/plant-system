'use client';

import { useState } from 'react';
import Image from 'next/image';
import imageCompression from 'browser-image-compression';
import { generateUploadSignature } from '@/app/actions/cloudinary';
import { analyzeImagesAndPopulateFields } from '@/app/actions/ai-analysis';
import { AIAnalysisButton } from '@/app/components/ai-analysis-button';
import { AIAnalysisProgress } from '@/app/components/ai-analysis-progress';
import type { AIResponse } from '@/lib/ai/ai-validation';

type AnalysisStage = 'preparing' | 'analyzing' | 'extracting' | 'populating' | 'complete';

type Props = {
  selectedFiles: File[];
  setSelectedFiles: React.Dispatch<React.SetStateAction<File[]>>;
  submitting: boolean;
  onAIAnalysisComplete: (data: Partial<AIResponse>) => void;
  aiFieldCount: number;
  onClearAIValues: () => void;
};

async function compressImage(file: File): Promise<File> {
  try {
    return await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    });
  } catch (error) {
    console.error('Compression error:', error);
    return file;
  }
}

export function PlantImageSection({
  selectedFiles,
  setSelectedFiles,
  submitting,
  onAIAnalysisComplete,
  aiFieldCount,
  onClearAIValues,
}: Props) {
  const [analyzingImages, setAnalyzingImages] = useState(false);
  const [analysisStage, setAnalysisStage] = useState<AnalysisStage>('preparing');
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    const totalFiles = selectedFiles.length + newFiles.length;

    if (totalFiles > 5) {
      alert('Maximum 5 images allowed per plant');
      return;
    }

    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAIAnalysis = async () => {
    if (selectedFiles.length < 2) return;

    setAnalyzingImages(true);
    setAnalysisError(null);
    setAnalysisStage('preparing');

    try {
      const imagesToAnalyze = selectedFiles.slice(0, 3);
      const signatureData = await generateUploadSignature();
      const imageUrls: string[] = [];

      for (const file of imagesToAnalyze) {
        const compressedFile = await compressImage(file);
        const uploadFormData = new FormData();
        uploadFormData.append('file', compressedFile);
        uploadFormData.append('folder', signatureData.folder);
        uploadFormData.append('api_key', signatureData.apiKey);
        uploadFormData.append('timestamp', signatureData.timestamp.toString());
        uploadFormData.append('signature', signatureData.signature);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
          { method: 'POST', body: uploadFormData }
        );

        if (response.ok) {
          const data = await response.json();
          imageUrls.push(data.secure_url);
        }
      }

      if (imageUrls.length === 0) {
        throw new Error('Failed to upload images for analysis. Please check your internet connection and try again.');
      }

      setAnalysisStage('analyzing');
      const result = await analyzeImagesAndPopulateFields({ imageUrls, maxImages: 3 });

      if (!result.success) {
        throw new Error(result.error);
      }

      setAnalysisStage('extracting');
      const aiData = result.data;

      setAnalysisStage('populating');
      if (aiData) {
        onAIAnalysisComplete(aiData);
      }

      setAnalysisStage('complete');
      setRetryCount(0);
    } catch (error) {
      console.error('AI Analysis error:', error);
      setAnalysisError(error instanceof Error ? error.message : 'AI analysis failed');

      if (retryCount < 2) {
        setTimeout(() => setAnalyzingImages(false), 2000);
      } else {
        setAnalyzingImages(false);
      }
    }
  };

  const retryAnalysis = () => {
    setRetryCount((prev) => prev + 1);
    handleAIAnalysis();
  };

  const getAnalysisStageText = () => {
    switch (analysisStage) {
      case 'preparing': return 'Preparing images...';
      case 'analyzing': return 'Analyzing plant...';
      case 'extracting': return 'Extracting measurements...';
      default: return 'Populating fields...';
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Plant Images
      </h2>

      {/* AI Analysis Progress Modal */}
      {analyzingImages && (
        <AIAnalysisProgress
          currentStage={analysisStage}
          estimatedTimeSeconds={30}
          onComplete={() => setAnalyzingImages(false)}
        />
      )}

      {/* Analysis Error */}
      {analysisError && (
        <div className="rounded-md border border-yellow-300 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-950/30">
          <div className="flex items-start gap-3">
            <svg
              className="h-5 w-5 shrink-0 text-yellow-600 dark:text-yellow-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                AI Analysis Failed
              </h3>
              <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-300">
                {analysisError}
              </p>
              {retryCount < 2 && (
                <button
                  type="button"
                  onClick={retryAnalysis}
                  className="mt-3 text-sm font-medium text-yellow-800 underline hover:text-yellow-900 dark:text-yellow-200 dark:hover:text-yellow-100"
                >
                  Try again ({2 - retryCount} retries remaining)
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAnalysisError(null)}
              aria-label="Dismiss error"
              className="text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-200"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* File Input */}
      <div>
        <label
          htmlFor="images"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Upload Images (Max 5)
        </label>
        <input
          id="images"
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          disabled={submitting || selectedFiles.length >= 5}
          className="mt-1 block w-full text-sm text-zinc-900 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-800 disabled:opacity-50 dark:text-zinc-50 dark:file:bg-zinc-50 dark:file:text-zinc-900 dark:hover:file:bg-zinc-200"
        />
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {selectedFiles.length} / 5 images selected
        </p>
      </div>

      {/* Image Previews */}
      {selectedFiles.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {selectedFiles.map((file, index) => (
            <div
              key={index}
              className="relative overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
            >
              <div className="aspect-square relative">
                <Image
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 33vw, 240px"
                  className="object-cover"
                  unoptimized
                />
              </div>
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label={`Remove image ${index + 1}`}
                className="absolute right-2 top-2 rounded-full bg-red-500 p-1.5 text-white hover:bg-red-600"
              >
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* AI Analysis Button */}
      <div className="mt-6">
        <AIAnalysisButton
          imageCount={selectedFiles.length}
          onAnalyze={handleAIAnalysis}
          disabled={submitting || analyzingImages}
          analyzing={analyzingImages}
          analysisStage={analyzingImages ? getAnalysisStageText() : undefined}
        />
      </div>

      {/* Clear AI Values */}
      {aiFieldCount > 0 && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900/50 dark:bg-green-950/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-900 dark:text-green-100">
                {aiFieldCount} field{aiFieldCount > 1 ? 's' : ''} populated by AI
              </p>
              <p className="mt-1 text-xs text-green-700 dark:text-green-300">
                Review and edit values as needed before submitting
              </p>
            </div>
            <button
              type="button"
              onClick={onClearAIValues}
              className="rounded-md border border-green-300 bg-white px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50 dark:border-green-700 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900"
            >
              Clear AI Values
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
