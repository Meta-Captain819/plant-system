'use client';

import { useState, useRef, useEffect, useCallback, useTransition } from 'react';
import { bulkUpdatePlants } from '@/app/actions/plants';

// ── Field definitions ──────────────────────────────────────────────────

interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'boolean' | 'date';
  options?: string[];
}

const EDITABLE_FIELDS: FieldDef[] = [
  { key: 'species', label: 'Species', type: 'text' },
  { key: 'zoneNumber', label: 'Zone Number', type: 'text' },
  { key: 'pitNumber', label: 'Pit Number', type: 'text' },
  { key: 'verificationNumber', label: 'Verification Number', type: 'text' },
  { key: 'status', label: 'Status', type: 'select', options: ['Trenched', 'Insite', 'Missing', 'Transplanted'] },
  { key: 'siteId', label: 'Site', type: 'select' },
  { key: 'categoryId', label: 'Category', type: 'select' },
  { key: 'gps', label: 'GPS', type: 'text' },
  { key: 'totalHeight', label: 'Total Height (m)', type: 'number' },
  { key: 'clearTrunkHeight', label: 'Clear Trunk Height (m)', type: 'number' },
  { key: 'trunkDiameter', label: 'Trunk Diameter (cm)', type: 'number' },
  { key: 'canopyDiameter', label: 'Canopy Diameter (m)', type: 'number' },
  { key: 'healthScore', label: 'Health Score (1-5)', type: 'number' },
  { key: 'vigor', label: 'Vigor', type: 'select', options: ['Low', 'Medium', 'High'] },
  { key: 'crownCondition', label: 'Crown Condition', type: 'select', options: ['Poor', 'Fair', 'Good', 'Excellent'] },
  { key: 'pestDisease', label: 'Pest/Disease', type: 'select', options: ['None', 'Suspected', 'Confirmed'] },
  { key: 'mechanicalDamage', label: 'Mechanical Damage', type: 'select', options: ['None', 'Minor', 'Moderate', 'Severe'] },
  { key: 'waterStress', label: 'Water Stress', type: 'select', options: ['None', 'Mild', 'Moderate', 'Severe'] },
  { key: 'soilCondition', label: 'Soil Condition', type: 'select', options: ['Good', 'Compacted', 'Poor', 'Waterlogged'] },
  { key: 'riskRating', label: 'Risk Rating', type: 'select', options: ['None', 'Low', 'Medium', 'High', 'Critical'] },
  { key: 'hazards', label: 'Hazards', type: 'text' },
  { key: 'targets', label: 'Targets', type: 'text' },
  { key: 'immediateAction', label: 'Immediate Action', type: 'boolean' },
  { key: 'recommendedActions', label: 'Recommended Actions', type: 'text' },
  { key: 'lastInspection', label: 'Last Inspection', type: 'date' },
  { key: 'nextInspectionDue', label: 'Next Inspection Due', type: 'date' },
];

// ── Props ──────────────────────────────────────────────────────────────

interface ReferenceOption {
  id: string;
  name?: string;
  prefix?: string;
}

export interface BulkEditDialogProps {
  onClose: () => void;
  selectedPlantIds: string[];
  onSuccess: () => void;
  sites: ReferenceOption[];
  categories: ReferenceOption[];
}

// ── Component ──────────────────────────────────────────────────────────

export function BulkEditDialog({
  onClose,
  selectedPlantIds,
  onSuccess,
  sites,
  categories,
}: BulkEditDialogProps) {
  const [fieldSearch, setFieldSearch] = useState('');
  const [selectedField, setSelectedField] = useState<FieldDef | null>(null);
  const [value, setValue] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Focus search input on mount
  useEffect(() => {
    const timer = setTimeout(() => searchInputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const filteredFields = EDITABLE_FIELDS.filter((f) =>
    f.label.toLowerCase().includes(fieldSearch.toLowerCase()),
  );

  const selectField = useCallback((field: FieldDef) => {
    setSelectedField(field);
    setFieldSearch(field.label);
    setDropdownOpen(false);
    setValue('');
    setError(null);
    setSuccessMsg(null);
  }, []);

  // Resolve dynamic options for siteId/categoryId
  const getOptions = useCallback(
    (field: FieldDef): { value: string; label: string }[] => {
      if (field.key === 'siteId') {
        return sites.map((s) => ({ value: s.id, label: s.name ?? s.id }));
      }
      if (field.key === 'categoryId') {
        return categories.map((c) => ({ value: c.id, label: c.name ?? c.id }));
      }
      if (field.options) {
        return field.options.map((o) => ({ value: o, label: o }));
      }
      return [];
    },
    [sites, categories],
  );

  const handleSubmit = useCallback(() => {
    if (!selectedField) return;
    setError(null);
    setSuccessMsg(null);

    startTransition(async () => {
      const result = await bulkUpdatePlants(selectedPlantIds, selectedField.key, value);
      if (result.success) {
        setSuccessMsg(`Updated ${result.updated} plant${result.updated === 1 ? '' : 's'}.`);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1200);
      } else {
        setError(result.error ?? 'Failed to update');
      }
    });
  }, [selectedField, selectedPlantIds, value, onSuccess, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div
        ref={containerRef}
        className="relative z-10 mx-4 w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Bulk Edit
            </h2>
            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {selectedPlantIds.length} plant{selectedPlantIds.length === 1 ? '' : 's'} selected
            </p>
          </div>
          <button
            onClick={onClose}
            title="Close"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Step 1 — Field Search/Select */}
        <div className="relative mb-4" ref={dropdownRef}>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Select Field
          </label>
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search fields…"
              value={fieldSearch}
              onChange={(e) => {
                setFieldSearch(e.target.value);
                setDropdownOpen(true);
                if (selectedField && e.target.value !== selectedField.label) {
                  setSelectedField(null);
                  setValue('');
                }
              }}
              onFocus={() => setDropdownOpen(true)}
              className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-emerald-400"
            />
          </div>

          {dropdownOpen && (
            <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
              {filteredFields.length === 0 && (
                <div className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
                  No matching fields
                </div>
              )}
              {filteredFields.map((f) => (
                <button
                  key={f.key}
                  onClick={() => selectField(f)}
                  className={`w-full px-4 py-2.5 text-left text-sm hover:bg-emerald-50 dark:hover:bg-emerald-900/30 ${
                    selectedField?.key === f.key
                      ? 'bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Step 2 — Value input (appears after field is selected) */}
        {selectedField && (
          <div className="mb-5">
            <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              New Value for &ldquo;{selectedField.label}&rdquo;
            </label>
            {renderValueInput(selectedField, value, setValue, getOptions)}
          </div>
        )}

        {/* Error / Success */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
            {successMsg}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedField || isPending}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Updating…
              </span>
            ) : (
              `Update ${selectedPlantIds.length} Plant${selectedPlantIds.length === 1 ? '' : 's'}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Value Input Renderer ───────────────────────────────────────────────

function renderValueInput(
  field: FieldDef,
  value: string,
  setValue: (v: string) => void,
  getOptions: (f: FieldDef) => { value: string; label: string }[],
) {
  const baseClass =
    'w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-emerald-400';

  switch (field.type) {
    case 'select': {
      const options = getOptions(field);
      return (
        <select
          value={value}
          onChange={(e) => setValue(e.target.value)}
          title={field.label}
          className={baseClass}
        >
          <option value="">Select…</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    }

    case 'boolean':
      return (
        <select
          value={value}
          onChange={(e) => setValue(e.target.value)}
          title={field.label}
          className={baseClass}
        >
          <option value="">Select…</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      );

    case 'number':
      return (
        <input
          type="number"
          step="any"
          min="0"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`Enter ${field.label.toLowerCase()}`}
          className={baseClass}
        />
      );

    case 'date':
      return (
        <input
          type="date"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          title={field.label}
          className={baseClass}
        />
      );

    default:
      return (
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`Enter ${field.label.toLowerCase()}`}
          className={baseClass}
        />
      );
  }
}
