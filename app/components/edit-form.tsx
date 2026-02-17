'use client';

import { useActionState } from 'react';
import { updatePlant } from '@/app/actions/plants';
import type { PlantFormState } from '@/types/plants';
import type { Plant, Site, Category, SerialPrefix } from '@/generated/prisma/client';
import Link from 'next/dist/client/link';

type Props = {
  plant: Plant;
  sites: Site[];
  categories: Category[];
  serialPrefixes: SerialPrefix[];
};

export function EditPlantForm({ plant, sites, categories, serialPrefixes }: Props) {
  const updatePlantWithId = updatePlant.bind(null, plant.id);
  const [state, action, pending] = useActionState<PlantFormState, FormData>(
    updatePlantWithId,
    undefined as unknown as PlantFormState
  );

  const lastInspection = new Date(plant.lastInspection).toISOString().split('T')[0];
  const nextInspectionDue = new Date(plant.nextInspectionDue).toISOString().split('T')[0];

  // Extract the suffix from the full serial number (e.g., "00001" from "AD12-00001")
  const currentSerialSuffix = plant.newSerialNumber?.split('-').slice(1).join('-') || '';

  return (
    <form action={action} className="space-y-8">
      {state?.message && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {state.message}
        </div>
      )}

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
              defaultValue={plant.species}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.species && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.species[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="zoneNumber"
              className="block text-sm font-semibold text-emerald-700 dark:text-emerald-400"
            >
              Zone Number *
            </label>
            <input
              type="text"
              id="zoneNumber"
              name="zoneNumber"
              required
              defaultValue={plant.zoneNumber}
              className="mt-1 block w-full rounded-md border-2 border-emerald-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-emerald-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.zoneNumber && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.zoneNumber[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="pitNumber"
              className="block text-sm font-semibold text-emerald-700 dark:text-emerald-400"
            >
              Pit Number *
            </label>
            <input
              type="text"
              id="pitNumber"
              name="pitNumber"
              required
              defaultValue={plant.pitNumber}
              className="mt-1 block w-full rounded-md border-2 border-emerald-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-emerald-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.pitNumber && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.pitNumber[0]}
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
              defaultValue={plant.siteId}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select a site</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
            {state?.errors?.siteId && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.siteId[0]}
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
              defaultValue={plant.categoryId}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {state?.errors?.categoryId && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.categoryId[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="serialPrefixId"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              New Serial Number Prefix
            </label>
            <select
              id="serialPrefixId"
              name="serialPrefixId"
              defaultValue={plant.serialPrefixId || ''}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">None (optional)</option>
              {serialPrefixes.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.prefix}
                </option>
              ))}
            </select>
            {plant.newSerialNumber && (
              <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                Current: {plant.newSerialNumber}
              </p>
            )}
            {state?.errors?.serialPrefixId && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.serialPrefixId[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="customSerialNumber"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Custom Serial Number Suffix
            </label>
            <input
              type="text"
              id="customSerialNumber"
              name="customSerialNumber"
              defaultValue={currentSerialSuffix}
              placeholder="e.g., 00123 (optional)"
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Enter suffix only (e.g., 00123). Leave empty to auto-generate new number.
            </p>
            {state?.errors?.customSerialNumber && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.customSerialNumber[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="verificationNumber"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Verification Number
            </label>
            <input
              type="text"
              id="verificationNumber"
              name="verificationNumber"
              defaultValue={plant.verificationNumber || ''}
              placeholder="e.g., VN-12345 (optional)"
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.verificationNumber && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.verificationNumber[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={plant.status || ''}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select status (optional)</option>
              <option value="Trenched">Trenched</option>
              <option value="Insite">Insite</option>
              <option value="Missing">Missing</option>
              <option value="Transplanted">Transplanted</option>
            </select>
            {state?.errors?.status && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.status[0]}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          GPS Coordinates
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label
              htmlFor="gps"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              GPS
            </label>
            <input
              type="text"
              id="gps"
              name="gps"
              defaultValue={plant.gps || ''}
              placeholder="e.g., 25.12345, 55.12345 (optional)"
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.gps && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.gps[0]}
              </p>
            )}
          </div>

          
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
              defaultValue={plant.totalHeight}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.totalHeight && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.totalHeight[0]}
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
              defaultValue={plant.clearTrunkHeight}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.clearTrunkHeight && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.clearTrunkHeight[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="trunkDiameter"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Trunk Diameter (cm @ 1.3m) *
            </label>
            <input
              type="number"
              id="trunkDiameter"
              name="trunkDiameter"
              step="0.1"
              required
              defaultValue={plant.trunkDiameter}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.trunkDiameter && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.trunkDiameter[0]}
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
              defaultValue={plant.canopyDiameter}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.canopyDiameter && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.canopyDiameter[0]}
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
              defaultValue={plant.healthScore}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select score</option>
              <option value="1">1 - Very Poor</option>
              <option value="2">2 - Poor</option>
              <option value="3">3 - Fair</option>
              <option value="4">4 - Good</option>
              <option value="5">5 - Excellent</option>
            </select>
            {state?.errors?.healthScore && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.healthScore[0]}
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
              defaultValue={plant.vigor}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select vigor</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            {state?.errors?.vigor && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.vigor[0]}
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
              defaultValue={plant.crownCondition}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select condition</option>
              <option value="Poor">Poor</option>
              <option value="Fair">Fair</option>
              <option value="Good">Good</option>
              <option value="Excellent">Excellent</option>
            </select>
            {state?.errors?.crownCondition && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.crownCondition[0]}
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
              defaultValue={plant.pestDisease}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select status</option>
              <option value="None">None</option>
              <option value="Suspected">Suspected</option>
              <option value="Confirmed">Confirmed</option>
            </select>
            {state?.errors?.pestDisease && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.pestDisease[0]}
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
              defaultValue={plant.mechanicalDamage}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select damage level</option>
              <option value="None">None</option>
              <option value="Minor">Minor</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
            {state?.errors?.mechanicalDamage && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.mechanicalDamage[0]}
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
              defaultValue={plant.waterStress}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select stress level</option>
              <option value="None">None</option>
              <option value="Mild">Mild</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
            {state?.errors?.waterStress && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.waterStress[0]}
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
              defaultValue={plant.soilCondition}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select condition</option>
              <option value="Good">Good</option>
              <option value="Compacted">Compacted</option>
              <option value="Poor">Poor</option>
              <option value="Waterlogged">Waterlogged</option>
            </select>
            {state?.errors?.soilCondition && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.soilCondition[0]}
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
              defaultValue={plant.riskRating}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Select risk rating</option>
              <option value="None">None</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
            {state?.errors?.riskRating && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.riskRating[0]}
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
              defaultValue={plant.immediateAction ? 'true' : 'false'}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
            {state?.errors?.immediateAction && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.immediateAction[0]}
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
              defaultValue={plant.hazards}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.hazards && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.hazards[0]}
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
              defaultValue={plant.targets}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
            />
            {state?.errors?.targets && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.targets[0]}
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
            defaultValue={plant.recommendedActions}
            className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500"
          />
          {state?.errors?.recommendedActions && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {state.errors.recommendedActions[0]}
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
              defaultValue={lastInspection}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {state?.errors?.lastInspection && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.lastInspection[0]}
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
              defaultValue={nextInspectionDue}
              className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            />
            {state?.errors?.nextInspectionDue && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {state.errors.nextInspectionDue[0]}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {pending ? 'Saving...' : 'Save Changes'}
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
