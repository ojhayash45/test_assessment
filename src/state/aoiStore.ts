import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { LatLngExpression } from 'leaflet';
import type { AOIFeature } from '@/utils/types';
import { AOI_COLORS, STORAGE_KEYS } from '@/config/map-config';

interface AOIStore {
  // Features
  features: AOIFeature[];
  selectedFeatureId: string | null;

  // Actions
  addFeature: (
    type: AOIFeature['type'],
    coordinates: LatLngExpression[] | LatLngExpression,
    name?: string
  ) => AOIFeature;
  updateFeature: (id: string, updates: Partial<AOIFeature>) => void;
  deleteFeature: (id: string) => void;
  selectFeature: (id: string | null) => void;
  toggleFeatureVisibility: (id: string) => void;
  clearAllFeatures: () => void;

  // Computed
  getFeatureById: (id: string) => AOIFeature | undefined;
  getVisibleFeatures: () => AOIFeature[];
  getFeatureCount: () => number;
}

const getNextColor = (existingFeatures: AOIFeature[]): string => {
  const usedColors = existingFeatures.map((f) => f.color);
  const availableColor = AOI_COLORS.find((c) => !usedColors.includes(c));
  return availableColor || AOI_COLORS[existingFeatures.length % AOI_COLORS.length];
};

export const useAOIStore = create<AOIStore>()(
  persist(
    (set, get) => ({
      features: [],
      selectedFeatureId: null,

      addFeature: (type, coordinates, name) => {
        const { features } = get();
        const newFeature: AOIFeature = {
          id: uuidv4(),
          name: name || `${type.charAt(0).toUpperCase() + type.slice(1)} ${features.length + 1}`,
          type,
          coordinates,
          color: getNextColor(features),
          visible: true,
          createdAt: new Date(),
        };

        set({ features: [...features, newFeature], selectedFeatureId: newFeature.id });
        return newFeature;
      },

      updateFeature: (id, updates) =>
        set((state) => ({
          features: state.features.map((f) =>
            f.id === id ? { ...f, ...updates } : f
          ),
        })),

      deleteFeature: (id) =>
        set((state) => ({
          features: state.features.filter((f) => f.id !== id),
          selectedFeatureId: state.selectedFeatureId === id ? null : state.selectedFeatureId,
        })),

      selectFeature: (id) => set({ selectedFeatureId: id }),

      toggleFeatureVisibility: (id) =>
        set((state) => ({
          features: state.features.map((f) =>
            f.id === id ? { ...f, visible: !f.visible } : f
          ),
        })),

      clearAllFeatures: () => set({ features: [], selectedFeatureId: null }),

      getFeatureById: (id) => get().features.find((f) => f.id === id),

      getVisibleFeatures: () => get().features.filter((f) => f.visible),

      getFeatureCount: () => get().features.length,
    }),
    {
      name: STORAGE_KEYS.aoiFeatures,
      partialize: (state) => ({
        features: state.features.map((f) => ({
          ...f,
          createdAt: f.createdAt instanceof Date ? f.createdAt.toISOString() : f.createdAt,
        })),
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.features = state.features.map((f) => ({
            ...f,
            createdAt: new Date(f.createdAt),
          }));
        }
      },
    }
  )
);
