import type { MapConfig, LayerConfig } from '@/utils/types';

// NRW WMS Configuration
export const MAP_CONFIG: MapConfig = {
  wmsUrl: 'https://www.wms.nrw.de/geobasis/wms_nw_dop',
  wmsLayers: 'nw_dop_rgb',
  defaultCenter: [51.4332, 7.6616], // Dortmund, NRW
  defaultZoom: 14,
  minZoom: 6,
  maxZoom: 20,
};

// Available base layers
export const BASE_LAYERS: LayerConfig[] = [
  {
    id: 'wms-dop',
    name: 'NRW Aerial Imagery (DOP)',
    type: 'wms',
    url: MAP_CONFIG.wmsUrl,
    visible: true,
    opacity: 1,
    params: {
      layers: MAP_CONFIG.wmsLayers,
      format: 'image/png',
      transparent: 'true',
      version: '1.3.0',
    },
  },
  {
    id: 'osm',
    name: 'OpenStreetMap',
    type: 'tile',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    visible: false,
    opacity: 1,
  },
];

// Feature colors for AOIs
export const AOI_COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Green
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#ec4899', // Pink
  '#f97316', // Orange
];

// Performance thresholds
export const PERFORMANCE_CONFIG = {
  maxFeaturesBeforeCluster: 500,
  debounceMs: 150,
  throttleMs: 100,
  virtualScrollThreshold: 100,
};

// Local storage keys
export const STORAGE_KEYS = {
  aoiFeatures: 'aoi-map-features',
  mapState: 'aoi-map-state',
  layerConfig: 'aoi-layer-config',
};
