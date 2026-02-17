'use client';

import { getAIFieldClasses, AIFieldIndicator } from '@/app/hooks/useAIPopulatedFields';
import type { Site, Category, SerialPrefix } from '@/generated/prisma/client';

type AIFieldName = 'species' | 'totalHeight' | 'clearTrunkHeight' | 'trunkDiameter' | 'canopyDiameter' |
  'healthScore' | 'vigor' | 'crownCondition' | 'pestDisease' | 'mechanicalDamage' |
  'waterStress' | 'soilCondition' | 'riskRating' | 'hazards' | 'targets' | 'recommendedActions' | 'status';

type Props = {
  sites: Site[];
  categories: Category[];
  serialPrefixes: SerialPrefix[];
  fieldErrors: Record<string, string[]>;
  isAIPopulated: (field: AIFieldName) => boolean;
  clearAIIndicator: (field: AIFieldName) => void;
  today: string;
  nextMonth: string;
};

const inputClass = "mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500";
const selectClass = "mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50";
const labelClass = "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const highlightLabelClass = "block text-sm font-semibold text-emerald-700 dark:text-emerald-400";
const highlightInputClass = "mt-1 block w-full rounded-md border-2 border-emerald-300 bg-white px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-emerald-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500";

function FieldError({ errors, field }: { errors: Record<string, string[]>; field: string }) {
  if (!errors?.[field]) return null;
  return <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors[field][0]}</p>;
}

function AIBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return <span className="text-xs text-green-600 dark:text-green-400"> (AI-suggested)</span>;
}

export function PlantFormFields({
  sites,
  categories,
  serialPrefixes,
  fieldErrors,
  isAIPopulated,
  clearAIIndicator,
  today,
  nextMonth,
}: Props) {
  return (
    <>
      {/* Basic Information */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Basic Information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative">
            <label htmlFor="species" className={labelClass}>
              Species *<AIBadge show={isAIPopulated('species')} />
            </label>
            <input
              type="text"
              id="species"
              name="species"
              required
              placeholder="e.g., Washingtonia robusta"
              onFocus={() => clearAIIndicator('species')}
              className={getAIFieldClasses(isAIPopulated('species'), inputClass + ' pr-9')}
            />
            <AIFieldIndicator show={isAIPopulated('species')} />
            <FieldError errors={fieldErrors} field="species" />
          </div>

          <div>
            <label htmlFor="zoneNumber" className={highlightLabelClass}>Zone Number *</label>
            <input type="text" id="zoneNumber" name="zoneNumber" required placeholder="e.g., Z-101" className={highlightInputClass} />
            <FieldError errors={fieldErrors} field="zoneNumber" />
          </div>

          <div>
            <label htmlFor="pitNumber" className={highlightLabelClass}>Pit Number *</label>
            <input type="text" id="pitNumber" name="pitNumber" required placeholder="e.g., P-205" className={highlightInputClass} />
            <FieldError errors={fieldErrors} field="pitNumber" />
          </div>

          <div>
            <label htmlFor="siteId" className={labelClass}>Site / Location *</label>
            <select id="siteId" name="siteId" required className={selectClass}>
              <option value="">Select a site</option>
              {sites.map((site) => <option key={site.id} value={site.id}>{site.name}</option>)}
            </select>
            <FieldError errors={fieldErrors} field="siteId" />
          </div>

          <div>
            <label htmlFor="categoryId" className={labelClass}>Category *</label>
            <select id="categoryId" name="categoryId" required className={selectClass}>
              <option value="">Select a category</option>
              {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
            <FieldError errors={fieldErrors} field="categoryId" />
          </div>

          <div>
            <label htmlFor="serialPrefixId" className={labelClass}>New Serial Number Prefix</label>
            <select id="serialPrefixId" name="serialPrefixId" className={selectClass}>
              <option value="">None (optional)</option>
              {serialPrefixes.map((sp) => <option key={sp.id} value={sp.id}>{sp.prefix}</option>)}
            </select>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Select a prefix to auto-generate a serial number</p>
            <FieldError errors={fieldErrors} field="serialPrefixId" />
          </div>

          <div>
            <label htmlFor="customSerialNumber" className={labelClass}>Custom Serial Number</label>
            <input type="text" id="customSerialNumber" name="customSerialNumber" placeholder="e.g., 00123 (optional)" className={inputClass} />
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Leave empty to auto-generate, or enter custom suffix</p>
            <FieldError errors={fieldErrors} field="customSerialNumber" />
          </div>

          <div>
            <label htmlFor="verificationNumber" className={labelClass}>Verification Number</label>
            <input type="text" id="verificationNumber" name="verificationNumber" placeholder="e.g., VN-12345 (optional)" className={inputClass} />
            <FieldError errors={fieldErrors} field="verificationNumber" />
          </div>

          <div className="relative">
            <label htmlFor="status" className={labelClass}>
              Status<AIBadge show={isAIPopulated('status')} />
            </label>
            <select id="status" name="status" onFocus={() => clearAIIndicator('status')} className={getAIFieldClasses(isAIPopulated('status'), selectClass + ' pr-9')}>
              <option value="">Select status (optional)</option>
              <option value="Trenched">Trenched</option>
              <option value="Insite">Insite</option>
              <option value="Missing">Missing</option>
              <option value="Transplanted">Transplanted</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('status')} />
            <FieldError errors={fieldErrors} field="status" />
          </div>
        </div>
      </section>

      {/* GPS Coordinates */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">GPS Coordinates</h2>
        <div>
          <label htmlFor="gps" className={labelClass}>GPS</label>
          <input type="text" id="gps" name="gps" placeholder="e.g., 25.12345, 55.12345 (optional)" className={inputClass + ' font-mono'} />
          <FieldError errors={fieldErrors} field="gps" />
        </div>
      </section>

      {/* Physical Measurements */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Physical Measurements</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {(['totalHeight', 'clearTrunkHeight', 'trunkDiameter', 'canopyDiameter'] as const).map((field) => {
            const labels: Record<string, string> = {
              totalHeight: 'Total Height (m) *',
              clearTrunkHeight: 'Clear Trunk Height (m) *',
              trunkDiameter: 'Trunk Diameter (cm) *',
              canopyDiameter: 'Canopy Diameter (m) *',
            };
            return (
              <div key={field} className="relative">
                <label htmlFor={field} className={labelClass}>
                  {labels[field]}<AIBadge show={isAIPopulated(field)} />
                </label>
                <input
                  type="number"
                  id={field}
                  name={field}
                  step="0.1"
                  required
                  onFocus={() => clearAIIndicator(field)}
                  className={getAIFieldClasses(isAIPopulated(field), inputClass + ' pr-9')}
                />
                <AIFieldIndicator show={isAIPopulated(field)} />
                <FieldError errors={fieldErrors} field={field} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Health Assessment */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Health Assessment</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <label htmlFor="healthScore" className={labelClass}>
              Health Score (1-5) *<AIBadge show={isAIPopulated('healthScore')} />
            </label>
            <select id="healthScore" name="healthScore" required onFocus={() => clearAIIndicator('healthScore')} className={getAIFieldClasses(isAIPopulated('healthScore'), selectClass + ' pr-9')}>
              <option value="">Select score</option>
              <option value="1">1 - Very Poor</option>
              <option value="2">2 - Poor</option>
              <option value="3">3 - Fair</option>
              <option value="4">4 - Good</option>
              <option value="5">5 - Excellent</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('healthScore')} />
            <FieldError errors={fieldErrors} field="healthScore" />
          </div>

          <div className="relative">
            <label htmlFor="vigor" className={labelClass}>
              Vigor *<AIBadge show={isAIPopulated('vigor')} />
            </label>
            <select id="vigor" name="vigor" required onFocus={() => clearAIIndicator('vigor')} className={getAIFieldClasses(isAIPopulated('vigor'), selectClass + ' pr-9')}>
              <option value="">Select vigor</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('vigor')} />
            <FieldError errors={fieldErrors} field="vigor" />
          </div>

          <div className="relative">
            <label htmlFor="crownCondition" className={labelClass}>
              Crown Condition *<AIBadge show={isAIPopulated('crownCondition')} />
            </label>
            <select id="crownCondition" name="crownCondition" required onFocus={() => clearAIIndicator('crownCondition')} className={getAIFieldClasses(isAIPopulated('crownCondition'), selectClass + ' pr-9')}>
              <option value="">Select condition</option>
              <option value="Poor">Poor</option>
              <option value="Fair">Fair</option>
              <option value="Good">Good</option>
              <option value="Excellent">Excellent</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('crownCondition')} />
            <FieldError errors={fieldErrors} field="crownCondition" />
          </div>

          <div className="relative">
            <label htmlFor="pestDisease" className={labelClass}>
              Pest / Disease *<AIBadge show={isAIPopulated('pestDisease')} />
            </label>
            <select id="pestDisease" name="pestDisease" required onFocus={() => clearAIIndicator('pestDisease')} className={getAIFieldClasses(isAIPopulated('pestDisease'), selectClass + ' pr-9')}>
              <option value="">Select status</option>
              <option value="None">None</option>
              <option value="Suspected">Suspected</option>
              <option value="Confirmed">Confirmed</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('pestDisease')} />
            <FieldError errors={fieldErrors} field="pestDisease" />
          </div>
        </div>
      </section>

      {/* Condition Assessment */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Condition Assessment</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="relative">
            <label htmlFor="mechanicalDamage" className={labelClass}>
              Mechanical Damage *<AIBadge show={isAIPopulated('mechanicalDamage')} />
            </label>
            <select id="mechanicalDamage" name="mechanicalDamage" required onFocus={() => clearAIIndicator('mechanicalDamage')} className={getAIFieldClasses(isAIPopulated('mechanicalDamage'), selectClass + ' pr-9')}>
              <option value="">Select damage level</option>
              <option value="None">None</option>
              <option value="Minor">Minor</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('mechanicalDamage')} />
            <FieldError errors={fieldErrors} field="mechanicalDamage" />
          </div>

          <div className="relative">
            <label htmlFor="waterStress" className={labelClass}>
              Water Stress *<AIBadge show={isAIPopulated('waterStress')} />
            </label>
            <select id="waterStress" name="waterStress" required onFocus={() => clearAIIndicator('waterStress')} className={getAIFieldClasses(isAIPopulated('waterStress'), selectClass + ' pr-9')}>
              <option value="">Select stress level</option>
              <option value="None">None</option>
              <option value="Mild">Mild</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('waterStress')} />
            <FieldError errors={fieldErrors} field="waterStress" />
          </div>

          <div className="relative">
            <label htmlFor="soilCondition" className={labelClass}>
              Soil Condition *<AIBadge show={isAIPopulated('soilCondition')} />
            </label>
            <select id="soilCondition" name="soilCondition" required onFocus={() => clearAIIndicator('soilCondition')} className={getAIFieldClasses(isAIPopulated('soilCondition'), selectClass + ' pr-9')}>
              <option value="">Select condition</option>
              <option value="Good">Good</option>
              <option value="Compacted">Compacted</option>
              <option value="Poor">Poor</option>
              <option value="Waterlogged">Waterlogged</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('soilCondition')} />
            <FieldError errors={fieldErrors} field="soilCondition" />
          </div>
        </div>
      </section>

      {/* Risk Assessment */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Risk Assessment</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative">
            <label htmlFor="riskRating" className={labelClass}>
              Risk Rating *<AIBadge show={isAIPopulated('riskRating')} />
            </label>
            <select id="riskRating" name="riskRating" required onFocus={() => clearAIIndicator('riskRating')} className={getAIFieldClasses(isAIPopulated('riskRating'), selectClass + ' pr-9')}>
              <option value="">Select risk rating</option>
              <option value="None">None</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
            <AIFieldIndicator show={isAIPopulated('riskRating')} />
            <FieldError errors={fieldErrors} field="riskRating" />
          </div>

          <div>
            <label htmlFor="immediateAction" className={labelClass}>Immediate Action Required *</label>
            <select id="immediateAction" name="immediateAction" required className={selectClass}>
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
            <FieldError errors={fieldErrors} field="immediateAction" />
          </div>

          <div className="relative">
            <label htmlFor="hazards" className={labelClass}>
              Hazards *<AIBadge show={isAIPopulated('hazards')} />
            </label>
            <input type="text" id="hazards" name="hazards" required placeholder="e.g., Falling fronds" onFocus={() => clearAIIndicator('hazards')} className={getAIFieldClasses(isAIPopulated('hazards'), inputClass + ' pr-9')} />
            <AIFieldIndicator show={isAIPopulated('hazards')} />
            <FieldError errors={fieldErrors} field="hazards" />
          </div>

          <div className="relative">
            <label htmlFor="targets" className={labelClass}>
              Targets *<AIBadge show={isAIPopulated('targets')} />
            </label>
            <input type="text" id="targets" name="targets" required placeholder="e.g., Pedestrian path" onFocus={() => clearAIIndicator('targets')} className={getAIFieldClasses(isAIPopulated('targets'), inputClass + ' pr-9')} />
            <AIFieldIndicator show={isAIPopulated('targets')} />
            <FieldError errors={fieldErrors} field="targets" />
          </div>
        </div>

        <div className="relative">
          <label htmlFor="recommendedActions" className={labelClass}>
            Recommended Actions *<AIBadge show={isAIPopulated('recommendedActions')} />
          </label>
          <textarea id="recommendedActions" name="recommendedActions" rows={3} required placeholder="e.g., Prune dead fronds, inspect pests" onFocus={() => clearAIIndicator('recommendedActions')} className={getAIFieldClasses(isAIPopulated('recommendedActions'), inputClass + ' pr-9')} />
          <AIFieldIndicator show={isAIPopulated('recommendedActions')} />
          <FieldError errors={fieldErrors} field="recommendedActions" />
        </div>
      </section>

      {/* Inspection Schedule */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Inspection Schedule</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="lastInspection" className={labelClass}>Last Inspection Date *</label>
            <input type="date" id="lastInspection" name="lastInspection" required defaultValue={today} className={inputClass} />
            <FieldError errors={fieldErrors} field="lastInspection" />
          </div>

          <div>
            <label htmlFor="nextInspectionDue" className={labelClass}>Next Inspection Due *</label>
            <input type="date" id="nextInspectionDue" name="nextInspectionDue" required defaultValue={nextMonth} className={inputClass} />
            <FieldError errors={fieldErrors} field="nextInspectionDue" />
          </div>
        </div>
      </section>
    </>
  );
}
