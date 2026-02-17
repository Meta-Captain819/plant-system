'use client';

import { useState } from 'react';
import { usePlantSelection } from './plant-selection-context';
import { ExportPlantsDropdown } from './export-plants-dropdown';
import { BulkEditDialog } from './bulk-edit-dialog';

interface ReferenceOption {
  id: string;
  name?: string;
  prefix?: string;
}

interface PlantsPageHeaderProps {
  isAdmin: boolean;
  canBulkEdit: boolean;
  sites: ReferenceOption[];
  categories: ReferenceOption[];
}

export function PlantsPageHeader({ isAdmin, canBulkEdit, sites, categories }: PlantsPageHeaderProps) {
  const { selectedPlantIds, clearSelection } = usePlantSelection();
  const [bulkEditOpen, setBulkEditOpen] = useState(false);

  return (
    <div className="mb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            Plants
          </h1>
          {selectedPlantIds.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100">
                {selectedPlantIds.length} selected
              </span>
              <button
                onClick={clearSelection}
                className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Clear
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          {canBulkEdit && selectedPlantIds.length > 0 && (
            <button
              onClick={() => setBulkEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Bulk Edit
            </button>
          )}
          {isAdmin && (
            <ExportPlantsDropdown
              selectedPlantIds={selectedPlantIds}
              onClearSelection={clearSelection}
            />
          )}
        </div>
      </div>

      {bulkEditOpen && (
        <BulkEditDialog
          onClose={() => setBulkEditOpen(false)}
          selectedPlantIds={selectedPlantIds}
          onSuccess={clearSelection}
          sites={sites}
          categories={categories}
        />
      )}
    </div>
  );
}
