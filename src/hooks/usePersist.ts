import { useEffect, useCallback } from 'react';
import { useAOIStore } from '@/state/aoiStore';
import { useMapStore } from '@/state/mapStore';

/**
 * Hook to manage persistence and provide export/import functionality
 */
export function usePersist() {
  const { features, clearAllFeatures } = useAOIStore();
  const { center, zoom, layers, resetMapState } = useMapStore();

  // Export features as GeoJSON
  const exportToGeoJSON = useCallback(() => {
    const geojson = {
      type: 'FeatureCollection',
      features: features.map((f) => ({
        type: 'Feature',
        id: f.id,
        properties: {
          name: f.name,
          featureType: f.type,
          color: f.color,
          createdAt: f.createdAt.toISOString(),
          area: f.area,
        },
        geometry:
          f.type === 'point'
            ? {
                type: 'Point',
                coordinates: Array.isArray(f.coordinates[0])
                  ? f.coordinates[0]
                  : f.coordinates,
              }
            : {
                type: 'Polygon',
                coordinates: [
                  [...(f.coordinates as [number, number][]).map(([lat, lng]) => [lng, lat])],
                ],
              },
      })),
    };

    const blob = new Blob([JSON.stringify(geojson, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aoi-export-${new Date().toISOString().split('T')[0]}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  }, [features]);

  // Export current session state
  const exportSession = useCallback(() => {
    const session = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      mapState: { center, zoom },
      layers: layers.map((l) => ({ id: l.id, visible: l.visible, opacity: l.opacity })),
      features: features.map((f) => ({
        ...f,
        createdAt: f.createdAt.toISOString(),
      })),
    };

    const blob = new Blob([JSON.stringify(session, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aoi-session-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [center, zoom, layers, features]);

  // Clear all persisted data
  const clearPersistedData = useCallback(() => {
    clearAllFeatures();
    resetMapState();
    localStorage.clear();
  }, [clearAllFeatures, resetMapState]);

  // Get storage usage info
  const getStorageInfo = useCallback(() => {
    let totalSize = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        totalSize += localStorage.getItem(key)?.length || 0;
      }
    }
    return {
      used: totalSize,
      usedFormatted: `${(totalSize / 1024).toFixed(2)} KB`,
      featureCount: features.length,
    };
  }, [features.length]);

  return {
    exportToGeoJSON,
    exportSession,
    clearPersistedData,
    getStorageInfo,
    hasPersistedData: features.length > 0,
  };
}
