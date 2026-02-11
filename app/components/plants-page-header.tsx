'use client';

import { usePlantSelection } from './plant-selection-context';
import { ExportPlantsDropdown } from './export-plants-dropdown';

interface PlantsPageHeaderProps {
  isAdmin: boolean;
}

export function PlantsPageHeader({ isAdmin }: PlantsPageHeaderProps) {
  const { selectedPlantIds, clearSelection } = usePlantSelection();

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
        {isAdmin && (
          <div className="flex justify-center sm:justify-end">
            <ExportPlantsDropdown
              selectedPlantIds={selectedPlantIds}
              onClearSelection={clearSelection}
            />
          </div>
        )}
      </div>
    </div>
  );
}
