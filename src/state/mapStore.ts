import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LatLngExpression, Map as LeafletMap } from 'leaflet';
import type { LayerConfig, DrawMode, MapState } from '@/utils/types';
import { BASE_LAYERS, MAP_CONFIG, STORAGE_KEYS } from '@/config/map-config';

interface MapStore {
  // Map instance
  map: LeafletMap | null;
  setMap: (map: LeafletMap | null) => void;

  // Map state
  center: LatLngExpression;
  zoom: number;
  setCenter: (center: LatLngExpression) => void;
  setZoom: (zoom: number) => void;
  setView: (center: LatLngExpression, zoom: number) => void;

  // Layers
  layers: LayerConfig[];
  toggleLayer: (layerId: string) => void;
  setLayerOpacity: (layerId: string, opacity: number) => void;

  // Drawing mode
  drawMode: DrawMode;
  setDrawMode: (mode: DrawMode) => void;

  // UI state
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  layerPanelOpen: boolean;
  toggleLayerPanel: () => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSearching: boolean;
  setIsSearching: (searching: boolean) => void;

  // Reset to defaults
  resetMapState: () => void;
}

export const useMapStore = create<MapStore>()(
  persist(
    (set, get) => ({
      // Map instance (not persisted)
      map: null,
      setMap: (map) => set({ map }),

      // Map state
      center: MAP_CONFIG.defaultCenter,
      zoom: MAP_CONFIG.defaultZoom,
      setCenter: (center) => set({ center }),
      setZoom: (zoom) => set({ zoom }),
      setView: (center, zoom) => {
        set({ center, zoom });
        const { map } = get();
        if (map) {
          map.setView(center, zoom);
        }
      },

      // Layers
      layers: BASE_LAYERS,
      toggleLayer: (layerId) =>
        set((state) => ({
          layers: state.layers.map((layer) =>
            layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
          ),
        })),
      setLayerOpacity: (layerId, opacity) =>
        set((state) => ({
          layers: state.layers.map((layer) =>
            layer.id === layerId ? { ...layer, opacity } : layer
          ),
        })),

      // Drawing mode
      drawMode: 'none',
      setDrawMode: (mode) => set({ drawMode: mode }),

      // UI state
      isFullscreen: false,
      toggleFullscreen: () => {
        const { isFullscreen } = get();
        if (!isFullscreen) {
          document.documentElement.requestFullscreen?.();
        } else {
          document.exitFullscreen?.();
        }
        set({ isFullscreen: !isFullscreen });
      },
      sidebarOpen: true,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      layerPanelOpen: false,
      toggleLayerPanel: () => set((state) => ({ layerPanelOpen: !state.layerPanelOpen })),

      // Search
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      isSearching: false,
      setIsSearching: (searching) => set({ isSearching: searching }),

      // Reset
      resetMapState: () =>
        set({
          center: MAP_CONFIG.defaultCenter,
          zoom: MAP_CONFIG.defaultZoom,
          layers: BASE_LAYERS,
          drawMode: 'none',
        }),
    }),
    {
      name: STORAGE_KEYS.mapState,
      partialize: (state) => ({
        center: state.center,
        zoom: state.zoom,
        layers: state.layers,
      }),
    }
  )
);
