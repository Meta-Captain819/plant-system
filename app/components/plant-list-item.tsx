'use client';

import { usePlantSelection } from './plant-selection-context';
import Link from 'next/link';
import Image from 'next/image';
import { DeletePlantButton } from './delete-button';

interface PlantListItemProps {
  plant: {
    id: string;
    plantId: string;
    species: string;
    zoneNumber: string;
    pitNumber: string;
    verificationNumber: string | null;
    newSerialNumber: string | null;
    healthScore: number;
    site: { name: string };
    category: { name: string };
    media: Array<{ cloudinaryUrl: string }>;
  };
  canEdit: boolean;
  layout: 'mobile' | 'tablet' | 'desktop';
}

export function PlantListItem({ plant, canEdit, layout }: PlantListItemProps) {
  const { isSelected, togglePlant } = usePlantSelection();
  const selected = isSelected(plant.id);

  if (layout === 'mobile') {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex gap-3">
          <div className="flex items-start pt-1 shrink-0">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => togglePlant(plant.id)}
              className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
            />
          </div>
          {plant.media[0] ? (
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md relative">
              <Image
                src={plant.media[0].cloudinaryUrl}
                alt={plant.species}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="h-16 w-16 shrink-0 rounded-md bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center">
              <svg className="h-8 w-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50 truncate sm:text-lg">
                  {plant.species}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 font-mono">
                  {plant.plantId}
                </p>
                <div className="mt-1 flex items-center gap-2 text-sm sm:gap-4">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Zone {plant.zoneNumber}, Pit {plant.pitNumber}
                  </span>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Link
                  href={`/dashboard/plants/${plant.id}`}
                  className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  View
                </Link>
                {canEdit && (
                  <>
                    <Link
                      href={`/dashboard/plants/${plant.id}/edit`}
                      className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                    >
                      Edit
                    </Link>
                    <DeletePlantButton plantId={plant.id} />
                  </>
                )}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="font-medium">Site:</span> <span className="text-zinc-600 dark:text-zinc-400">{plant.site.name}</span>
              </div>
              <div>
                <span className="font-medium">Category:</span> <span className="text-zinc-600 dark:text-zinc-400">{plant.category.name}</span>
              </div>
              <div>
                <span className="font-medium">Health:</span> <span className="text-zinc-600 dark:text-zinc-400">{plant.healthScore}/5</span>
              </div>
              <div>
                <span className="font-medium">Verification No:</span> <span className="text-zinc-600 dark:text-zinc-400">{plant.verificationNumber || 'N/A'}</span>
              </div>
              <div className="col-span-2">
                <span className="font-medium">New Serial:</span> <span className="text-zinc-600 dark:text-zinc-400">{plant.newSerialNumber || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export function PlantListCheckbox({ plantId }: { plantId: string }) {
  const { isSelected, togglePlant } = usePlantSelection();
  const selected = isSelected(plantId);

  return (
    <input
      type="checkbox"
      checked={selected}
      onChange={() => togglePlant(plantId)}
      className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
      onClick={(e) => e.stopPropagation()}
    />
  );
}

export function SelectAllCheckbox({ plantIds }: { plantIds: string[] }) {
  const { selectedPlantIds, toggleAll } = usePlantSelection();
  const allSelected = plantIds.length > 0 && selectedPlantIds.length === plantIds.length;
  const someSelected = selectedPlantIds.length > 0 && selectedPlantIds.length < plantIds.length;

  return (
    <input
      type="checkbox"
      checked={allSelected}
      ref={(input) => {
        if (input) {
          input.indeterminate = someSelected;
        }
      }}
      onChange={() => toggleAll(plantIds)}
      className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
    />
  );
}
