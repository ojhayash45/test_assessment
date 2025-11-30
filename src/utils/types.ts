import type { LatLngExpression, LatLngBoundsExpression } from 'leaflet';

export interface AOIFeature {
  id: string;
  name: string;
  type: 'polygon' | 'point' | 'rectangle';
  coordinates: LatLngExpression[] | LatLngExpression;
  color: string;
  visible: boolean;
  createdAt: Date;
  area?: number; // in square meters for polygons
}

export interface MapState {
  center: LatLngExpression;
  zoom: number;
  bounds?: LatLngBoundsExpression;
}

export interface LayerConfig {
  id: string;
  name: string;
  type: 'wms' | 'tile' | 'feature';
  url: string;
  visible: boolean;
  opacity: number;
  params?: Record<string, string>;
}

export type DrawMode = 'none' | 'polygon' | 'point' | 'rectangle';

export interface GeocodingResult {
  display_name: string;
  lat: string;
  lon: string;
  boundingbox?: string[];
  type?: string;
  importance?: number;
}

export interface MapConfig {
  wmsUrl: string;
  wmsLayers: string;
  defaultCenter: LatLngExpression;
  defaultZoom: number;
  minZoom: number;
  maxZoom: number;
}

export interface PerformanceMetrics {
  featuresCount: number;
  lastRenderTime: number;
  fps: number;
}
