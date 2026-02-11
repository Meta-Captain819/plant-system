'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface PlantSelectionContextValue {
  selectedPlantIds: string[];
  togglePlant: (plantId: string) => void;
  toggleAll: (plantIds: string[]) => void;
  clearSelection: () => void;
  isSelected: (plantId: string) => boolean;
}

const PlantSelectionContext = createContext<PlantSelectionContextValue | null>(null);

export function PlantSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedPlantIds, setSelectedPlantIds] = useState<string[]>([]);

  const togglePlant = useCallback((plantId: string) => {
    setSelectedPlantIds((prev) =>
      prev.includes(plantId)
        ? prev.filter((id) => id !== plantId)
        : [...prev, plantId],
    );
  }, []);

  const toggleAll = useCallback((plantIds: string[]) => {
    setSelectedPlantIds((prev) =>
      prev.length === plantIds.length ? [] : plantIds,
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedPlantIds([]);
  }, []);

  const isSelected = useCallback(
    (plantId: string) => selectedPlantIds.includes(plantId),
    [selectedPlantIds],
  );

  return (
    <PlantSelectionContext.Provider
      value={{
        selectedPlantIds,
        togglePlant,
        toggleAll,
        clearSelection,
        isSelected,
      }}
    >
      {children}
    </PlantSelectionContext.Provider>
  );
}

export function usePlantSelection() {
  const context = useContext(PlantSelectionContext);
  if (!context) {
    throw new Error('usePlantSelection must be used within PlantSelectionProvider');
  }
  return context;
}
