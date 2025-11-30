import type { LatLng, LatLngBounds } from 'leaflet';
import L from 'leaflet';

/**
 * Calculate polygon area in square meters using Shoelace formula
 */
export function calculatePolygonArea(latlngs: L.LatLng[]): number {
  if (latlngs.length < 3) return 0;

  // Convert to meters using UTM-like projection for NRW area
  const metersPoints = latlngs.map((ll) => {
    const x = ll.lng * 111320 * Math.cos((ll.lat * Math.PI) / 180);
    const y = ll.lat * 110540;
    return { x, y };
  });

  // Shoelace formula
  let area = 0;
  for (let i = 0; i < metersPoints.length; i++) {
    const j = (i + 1) % metersPoints.length;
    area += metersPoints[i].x * metersPoints[j].y;
    area -= metersPoints[j].x * metersPoints[i].y;
  }

  return Math.abs(area / 2);
}

/**
 * Format area for display
 */
export function formatArea(sqMeters: number): string {
  if (sqMeters < 10000) {
    return `${sqMeters.toFixed(0)} m²`;
  } else if (sqMeters < 1000000) {
    return `${(sqMeters / 10000).toFixed(2)} ha`;
  } else {
    return `${(sqMeters / 1000000).toFixed(2)} km²`;
  }
}

/**
 * Format coordinates for display
 */
export function formatCoordinates(lat: number, lng: number, precision = 6): string {
  return `${lat.toFixed(precision)}°, ${lng.toFixed(precision)}°`;
}

/**
 * Build WMS URL with parameters
 */
export function buildWMSUrl(
  baseUrl: string,
  params: Record<string, string | number | boolean>
): string {
  const url = new URL(baseUrl);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });
  return url.toString();
}

/**
 * Get bounds center
 */
export function getBoundsCenter(bounds: LatLngBounds): LatLng {
  return bounds.getCenter();
}

/**
 * Throttle function for performance
 */
export function throttle<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Check if point is within bounds
 */
export function isPointInBounds(point: LatLng, bounds: LatLngBounds): boolean {
  return bounds.contains(point);
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Convert EPSG:4326 to pixel coordinates for clustering
 */
export function latLngToPoint(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const x = Math.floor(((lng + 180) / 360) * Math.pow(2, zoom) * 256);
  const y = Math.floor(
    ((1 -
      Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) /
      2) *
      Math.pow(2, zoom) *
      256
  );
  return { x, y };
}

/**
 * Cluster nearby points for performance
 */
export function clusterPoints<T extends { lat: number; lng: number }>(
  points: T[],
  zoom: number,
  gridSize = 60
): Map<string, T[]> {
  const clusters = new Map<string, T[]>();

  points.forEach((point) => {
    const pixel = latLngToPoint(point.lat, point.lng, zoom);
    const cellX = Math.floor(pixel.x / gridSize);
    const cellY = Math.floor(pixel.y / gridSize);
    const key = `${cellX},${cellY}`;

    if (!clusters.has(key)) {
      clusters.set(key, []);
    }
    clusters.get(key)!.push(point);
  });

  return clusters;
}
