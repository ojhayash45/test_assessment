import { useCallback, useRef, useState } from 'react';
import type { LatLng, Map as LeafletMap, Polyline, CircleMarker } from 'leaflet';
import L from 'leaflet';
import { useMapStore } from '@/state/mapStore';
import { useAOIStore } from '@/state/aoiStore';
import type { DrawMode } from '@/utils/types';

export function useDraw() {
  const { map, drawMode, setDrawMode } = useMapStore();
  const { addFeature } = useAOIStore();
  
  const [currentPoints, setCurrentPoints] = useState<LatLng[]>([]);
  const polylineRef = useRef<Polyline | null>(null);
  const markersRef = useRef<CircleMarker[]>([]);

  // Clear temporary drawing layers
  const clearDrawing = useCallback(() => {
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    setCurrentPoints([]);
  }, []);

  // Add point to current drawing
  const addPoint = useCallback(
    (latlng: LatLng) => {
      if (!map) return;

      setCurrentPoints((prev) => {
        const newPoints = [...prev, latlng];

        // Update polyline
        if (drawMode === 'polygon') {
          if (polylineRef.current) {
            polylineRef.current.setLatLngs(newPoints);
          } else {
            polylineRef.current = L.polyline(newPoints, {
              color: '#3b82f6',
              weight: 2,
              dashArray: '5, 10',
            }).addTo(map);
          }
        }

        // Add vertex marker
        const marker = L.circleMarker(latlng, {
          radius: 6,
          fillColor: '#3b82f6',
          fillOpacity: 1,
          color: '#ffffff',
          weight: 2,
        }).addTo(map);
        markersRef.current.push(marker);

        return newPoints;
      });
    },
    [map, drawMode]
  );

  // Complete polygon drawing
  const completePolygon = useCallback(() => {
    if (currentPoints.length < 3) {
      clearDrawing();
      return null;
    }

    const coordinates = currentPoints.map((p) => [p.lat, p.lng] as [number, number]);
    const feature = addFeature('polygon', coordinates);
    
    clearDrawing();
    setDrawMode('none');
    
    return feature;
  }, [currentPoints, addFeature, clearDrawing, setDrawMode]);

  // Add single point
  const addSinglePoint = useCallback(
    (latlng: LatLng) => {
      const feature = addFeature('point', [latlng.lat, latlng.lng]);
      setDrawMode('none');
      return feature;
    },
    [addFeature, setDrawMode]
  );

  // Handle map click during drawing
  const handleDrawClick = useCallback(
    (latlng: LatLng) => {
      if (drawMode === 'none') return;

      if (drawMode === 'point') {
        addSinglePoint(latlng);
      } else if (drawMode === 'polygon') {
        addPoint(latlng);
      }
    },
    [drawMode, addSinglePoint, addPoint]
  );

  // Handle double click to complete polygon
  const handleDrawDoubleClick = useCallback(() => {
    if (drawMode === 'polygon' && currentPoints.length >= 3) {
      completePolygon();
    }
  }, [drawMode, currentPoints.length, completePolygon]);

  // Cancel current drawing
  const cancelDrawing = useCallback(() => {
    clearDrawing();
    setDrawMode('none');
  }, [clearDrawing, setDrawMode]);

  // Start drawing mode
  const startDrawing = useCallback(
    (mode: DrawMode) => {
      clearDrawing();
      setDrawMode(mode);
    },
    [clearDrawing, setDrawMode]
  );

  return {
    drawMode,
    currentPoints,
    startDrawing,
    handleDrawClick,
    handleDrawDoubleClick,
    completePolygon,
    cancelDrawing,
    clearDrawing,
    isDrawing: drawMode !== 'none',
    canComplete: drawMode === 'polygon' && currentPoints.length >= 3,
  };
}
