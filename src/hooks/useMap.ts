import { useCallback, useEffect, useRef } from 'react';
import type { Map as LeafletMap, LatLngExpression } from 'leaflet';
import { useMapStore } from '@/state/mapStore';
import { throttle } from '@/utils/map-utils';

export function useMap() {
  const mapRef = useRef<LeafletMap | null>(null);
  const {
    map,
    setMap,
    center,
    zoom,
    setCenter,
    setZoom,
    setView,
  } = useMapStore();

  // Set map instance
  const handleMapReady = useCallback((mapInstance: LeafletMap) => {
    mapRef.current = mapInstance;
    setMap(mapInstance);

    // Throttled move handler for performance
    const handleMove = throttle(() => {
      if (mapInstance) {
        const newCenter = mapInstance.getCenter();
        const newZoom = mapInstance.getZoom();
        setCenter([newCenter.lat, newCenter.lng]);
        setZoom(newZoom);
      }
    }, 100);

    mapInstance.on('moveend', handleMove);
    mapInstance.on('zoomend', handleMove);

    return () => {
      mapInstance.off('moveend', handleMove);
      mapInstance.off('zoomend', handleMove);
    };
  }, [setMap, setCenter, setZoom]);

  // Fly to location
  const flyTo = useCallback(
    (location: LatLngExpression, targetZoom?: number) => {
      if (map) {
        map.flyTo(location, targetZoom || zoom, {
          duration: 1.5,
          easeLinearity: 0.25,
        });
      }
    },
    [map, zoom]
  );

  // Fit bounds
  const fitBounds = useCallback(
    (bounds: L.LatLngBoundsExpression, padding?: number) => {
      if (map) {
        map.fitBounds(bounds, { padding: [padding || 50, padding || 50] });
      }
    },
    [map]
  );

  // Zoom controls
  const zoomIn = useCallback(() => {
    if (map) {
      map.zoomIn(1, { animate: true });
    }
  }, [map]);

  const zoomOut = useCallback(() => {
    if (map) {
      map.zoomOut(1, { animate: true });
    }
  }, [map]);

  // Reset view
  const resetView = useCallback(() => {
    if (map) {
      setView(center, zoom);
    }
  }, [map, center, zoom, setView]);

  // Get current bounds
  const getBounds = useCallback(() => {
    return map?.getBounds();
  }, [map]);

  // Invalidate size (for resize handling)
  const invalidateSize = useCallback(() => {
    if (map) {
      map.invalidateSize();
    }
  }, [map]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        setMap(null);
      }
    };
  }, [setMap]);

  return {
    map,
    mapRef,
    handleMapReady,
    flyTo,
    fitBounds,
    zoomIn,
    zoomOut,
    resetView,
    getBounds,
    invalidateSize,
    center,
    zoom,
  };
}
