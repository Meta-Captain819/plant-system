'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import imageCompression from 'browser-image-compression';
import { createPlantWithImages } from '@/app/actions/plants-with-images';
import { generateUploadSignature } from '@/app/actions/cloudinary';
import { useAIPopulatedFields } from '@/app/hooks/useAIPopulatedFields';
import { PlantImageSection } from './plant-image-section';
import { PlantFormFields } from './plant-form-fields';
import type { Site, Category, SerialPrefix } from '@/generated/prisma/client';
import type { AIResponse } from '@/lib/ai/ai-validation';

type Props = {
  sites: Site[];
  categories: Category[];
  serialPrefixes: SerialPrefix[];
};

const AI_FIELD_NAMES: Array<keyof AIResponse> = [
  'species', 'totalHeight', 'clearTrunkHeight', 'trunkDiameter', 'canopyDiameter',
  'healthScore', 'vigor', 'crownCondition', 'pestDisease', 'mechanicalDamage',
  'waterStress', 'soilCondition', 'riskRating', 'hazards', 'targets', 'recommendedActions', 'status',
];

export function PlantFormWithImages({ sites, categories, serialPrefixes }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const {
    isAIPopulated,
    markFieldsAsAI,
    clearAIIndicator,
    clearAllAIFields,
    aiFieldCount,
  } = useAIPopulatedFields();

  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const handleAIAnalysisComplete = (aiData: Partial<AIResponse>) => {
    if (!formRef.current) return;

    Object.entries(aiData).forEach(([fieldName, value]) => {
      if (value !== null && value !== undefined) {
        const input = formRef.current?.elements.namedItem(fieldName) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
        if (input) {
          input.value = typeof value === 'number' ? String(value) : String(value);
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });

    markFieldsAsAI(aiData);
  };

  const handleClearAIValues = () => {
    if (!formRef.current) return;

    AI_FIELD_NAMES.forEach((fieldName) => {
      if (isAIPopulated(fieldName)) {
        const input = formRef.current?.elements.namedItem(fieldName) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
        if (input) input.value = '';
      }
    });

    clearAllAIFields();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const formData = new FormData(e.currentTarget);
      const uploadedImages: { publicId: string; url: string }[] = [];

      if (selectedFiles.length > 0) {
        const signatureData = await generateUploadSignature();

        for (const file of selectedFiles) {
          const compressedFile = await imageCompression(file, {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
          });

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

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `Upload failed with status ${response.status}`);
          }

          const data = await response.json();
          uploadedImages.push({ publicId: data.public_id, url: data.secure_url });
        }
      }

      const result = await createPlantWithImages(formData, uploadedImages);

      if (result?.errors) {
        setFieldErrors(result.errors);
        return;
      }

      if (result?.message) {
        setError(result.message);
        return;
      }

      router.push('/dashboard/plants');
    } catch (err) {
      console.error('Submit error:', err);
      setError(err instanceof Error ? err.message : 'Failed to create plant');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {error}
        </div>
      )}

      <PlantImageSection
        selectedFiles={selectedFiles}
        setSelectedFiles={setSelectedFiles}
        submitting={submitting}
        onAIAnalysisComplete={handleAIAnalysisComplete}
        aiFieldCount={aiFieldCount}
        onClearAIValues={handleClearAIValues}
      />

      <PlantFormFields
        sites={sites}
        categories={categories}
        serialPrefixes={serialPrefixes}
        fieldErrors={fieldErrors}
        isAIPopulated={isAIPopulated}
        clearAIIndicator={clearAIIndicator}
        today={today}
        nextMonth={nextMonth}
      />

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {submitting ? 'Creating plant and uploading images...' : 'Register Plant'}
        </button>
        <Link
          href="/dashboard/plants"
          className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
