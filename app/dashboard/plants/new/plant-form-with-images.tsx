'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import imageCompression from 'browser-image-compression';
import { createPlantWithImages } from '@/app/actions/plants-with-images';
import { generateUploadSignature } from '@/app/actions/cloudinary';
import type { Site, Category } from '@/generated/prisma/client';

type Props = {
  sites: Site[];
  categories: Category[];
};

export function PlantFormWithImages({ sites, categories }: Props) {
  const router = useRouter();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const compressImage = async (file: File): Promise<File> => {
    try {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };
      return await imageCompression(file, options);
    } catch (error) {
      console.error('Compression error:', error);
      return file;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const formData = new FormData(e.currentTarget);
      const uploadedImages: { publicId: string; url: string }[] = [];

      // Upload images first if any
      if (selectedFiles.length > 0) {
        const signatureData = await generateUploadSignature();

        for (const file of selectedFiles) {
          const compressedFile = await compressImage(file);

          const uploadFormData = new FormData();
          uploadFormData.append('file', compressedFile);
          uploadFormData.append('folder', signatureData.folder);
          uploadFormData.append('api_key', signatureData.apiKey);
          uploadFormData.append('timestamp', signatureData.timestamp.toString());
          uploadFormData.append('signature', signatureData.signature);

          const response = await fetch(
            `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
            {
              method: 'POST',
              body: uploadFormData,
            }
          );

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Cloudinary upload error:', errorData);
            throw new Error(errorData.error?.message || `Upload failed with status ${response.status}`);
          }

          const data = await response.json();
          uploadedImages.push({
            publicId: data.public_id,
            url: data.secure_url,
          });
        }
      }

      // Create plant with images atomically
      const result = await createPlantWithImages(formData, uploadedImages);

      if (result && result.errors) {
        setFieldErrors(result.errors);
        return;
      }

      if (result && result.message) {
        setError(result.message);
        return;
      }

      // Success - navigate to plants list
      router.push('/dashboard/plants');
    } catch (error) {
      console.error('Submit error:', error);
      setError(error instanceof Error ? error.message : 'Failed to create plant');
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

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

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {error}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Plant Images
        </h2>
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
                  className="absolute right-2 top-2 rounded-full bg-red-500 p-1.5 text-white hover:bg-red-600"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-label="Remove image"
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
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Basic Information
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="species"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Species *
            </label>
            <input
              type="text"
              id="species"
              name="species"
              required
              placeholder="e.g., Washingtonia robusta"
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {fieldErrors?.species && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.species[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="siteId"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Site / Location *
            </label>
            <select
              id="siteId"
              name="siteId"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select a site</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
            {fieldErrors?.siteId && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.siteId[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="categoryId"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Category *
            </label>
            <select
              id="categoryId"
              name="categoryId"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {fieldErrors?.categoryId && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.categoryId[0]}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          GPS Coordinates
        </h2>
        <div>
          <label
            htmlFor="gps"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            GPS *
          </label>
          <input
            type="text"
            id="gps"
            name="gps"
            required
            placeholder="e.g., 25.12345, 55.12345"
            className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
          />
          {fieldErrors?.gps && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {fieldErrors.gps[0]}
            </p>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Physical Measurements
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="totalHeight"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Total Height (m) *
            </label>
            <input
              type="number"
              id="totalHeight"
              name="totalHeight"
              step="0.1"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {fieldErrors?.totalHeight && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.totalHeight[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="clearTrunkHeight"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Clear Trunk Height (m) *
            </label>
            <input
              type="number"
              id="clearTrunkHeight"
              name="clearTrunkHeight"
              step="0.1"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {fieldErrors?.clearTrunkHeight && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.clearTrunkHeight[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="trunkDiameter"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Trunk Diameter (cm) *
            </label>
            <input
              type="number"
              id="trunkDiameter"
              name="trunkDiameter"
              step="0.1"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {fieldErrors?.trunkDiameter && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.trunkDiameter[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="canopyDiameter"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Canopy Diameter (m) *
            </label>
            <input
              type="number"
              id="canopyDiameter"
              name="canopyDiameter"
              step="0.1"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {fieldErrors?.canopyDiameter && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.canopyDiameter[0]}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Health Assessment
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="healthScore"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Health Score (1-5) *
            </label>
            <select
              id="healthScore"
              name="healthScore"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select score</option>
              <option value="1">1 - Very Poor</option>
              <option value="2">2 - Poor</option>
              <option value="3">3 - Fair</option>
              <option value="4">4 - Good</option>
              <option value="5">5 - Excellent</option>
            </select>
            {fieldErrors?.healthScore && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.healthScore[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="vigor"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Vigor *
            </label>
            <select
              id="vigor"
              name="vigor"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select vigor</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            {fieldErrors?.vigor && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.vigor[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="crownCondition"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Crown Condition *
            </label>
            <select
              id="crownCondition"
              name="crownCondition"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select condition</option>
              <option value="Poor">Poor</option>
              <option value="Fair">Fair</option>
              <option value="Good">Good</option>
              <option value="Excellent">Excellent</option>
            </select>
            {fieldErrors?.crownCondition && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.crownCondition[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="pestDisease"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Pest / Disease *
            </label>
            <select
              id="pestDisease"
              name="pestDisease"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select status</option>
              <option value="None">None</option>
              <option value="Suspected">Suspected</option>
              <option value="Confirmed">Confirmed</option>
            </select>
            {fieldErrors?.pestDisease && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.pestDisease[0]}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Condition Assessment
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="mechanicalDamage"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Mechanical Damage *
            </label>
            <select
              id="mechanicalDamage"
              name="mechanicalDamage"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select damage level</option>
              <option value="None">None</option>
              <option value="Minor">Minor</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
            {fieldErrors?.mechanicalDamage && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.mechanicalDamage[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="waterStress"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Water Stress *
            </label>
            <select
              id="waterStress"
              name="waterStress"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select stress level</option>
              <option value="None">None</option>
              <option value="Mild">Mild</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
            {fieldErrors?.waterStress && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.waterStress[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="soilCondition"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Soil Condition *
            </label>
            <select
              id="soilCondition"
              name="soilCondition"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select condition</option>
              <option value="Good">Good</option>
              <option value="Compacted">Compacted</option>
              <option value="Poor">Poor</option>
              <option value="Waterlogged">Waterlogged</option>
            </select>
            {fieldErrors?.soilCondition && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.soilCondition[0]}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Risk Assessment
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="riskRating"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Risk Rating *
            </label>
            <select
              id="riskRating"
              name="riskRating"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select risk rating</option>
              <option value="None">None</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
            {fieldErrors?.riskRating && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.riskRating[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="immediateAction"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Immediate Action Required *
            </label>
            <select
              id="immediateAction"
              name="immediateAction"
              required
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
            {fieldErrors?.immediateAction && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.immediateAction[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="hazards"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Hazards *
            </label>
            <input
              type="text"
              id="hazards"
              name="hazards"
              required
              placeholder="e.g., Falling fronds"
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {fieldErrors?.hazards && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.hazards[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="targets"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Targets *
            </label>
            <input
              type="text"
              id="targets"
              name="targets"
              required
              placeholder="e.g., Pedestrian path"
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {fieldErrors?.targets && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.targets[0]}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="recommendedActions"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Recommended Actions *
          </label>
          <textarea
            id="recommendedActions"
            name="recommendedActions"
            rows={3}
            required
            placeholder="e.g., Prune dead fronds, inspect pests"
            className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
          />
          {fieldErrors?.recommendedActions && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {fieldErrors.recommendedActions[0]}
            </p>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Inspection Schedule
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="lastInspection"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Last Inspection Date *
            </label>
            <input
              type="date"
              id="lastInspection"
              name="lastInspection"
              required
              defaultValue={today}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {fieldErrors?.lastInspection && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.lastInspection[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="nextInspectionDue"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Next Inspection Due *
            </label>
            <input
              type="date"
              id="nextInspectionDue"
              name="nextInspectionDue"
              required
              defaultValue={nextMonth}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {fieldErrors?.nextInspectionDue && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {fieldErrors.nextInspectionDue[0]}
              </p>
            )}
          </div>
        </div>
      </section>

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

