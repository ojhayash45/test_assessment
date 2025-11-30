import React, { useEffect, useRef, useCallback } from 'react';
import { MapContainer as LeafletMapContainer, useMapEvents, useMap as useLeafletMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMapStore } from '@/state/mapStore';
import { useMap } from '@/hooks/useMap';
import { useDraw } from '@/hooks/useDraw';
import { MAP_CONFIG } from '@/config/map-config';
import { WmsLayer } from './WmsLayer';
import { AOILayers } from './AOILayers';
import { cn } from '@/lib/utils';

// Fix Leaflet default icon issue
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface MapEventsProps {
  onMapReady: (map: L.Map) => void;
  handleDrawClick: (latlng: L.LatLng) => void;
  handleDrawDoubleClick: () => void;
}

function MapEvents({ onMapReady, handleDrawClick, handleDrawDoubleClick }: MapEventsProps) {
  const map = useLeafletMap();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (map && !hasInitialized.current) {
      hasInitialized.current = true;
      onMapReady(map);
    }
  }, [map, onMapReady]);

  useMapEvents({
    click: (e) => {
      handleDrawClick(e.latlng);
    },
    dblclick: () => {
      handleDrawDoubleClick();
    },
  });

  return null;
}

interface MapContainerProps {
  className?: string;
}

export function MapContainerComponent({ className }: MapContainerProps) {
  const { center, zoom, layers, drawMode } = useMapStore();
  const { handleMapReady } = useMap();
  const { handleDrawClick, handleDrawDoubleClick } = useDraw();

  const wmsLayer = layers.find((l) => l.id === 'wms-dop' && l.visible);
  const osmLayer = layers.find((l) => l.id === 'osm' && l.visible);

  const isDrawing = drawMode !== 'none';

  return (
    <LeafletMapContainer
      center={center}
      zoom={zoom}
      minZoom={MAP_CONFIG.minZoom}
      maxZoom={MAP_CONFIG.maxZoom}
      className={cn(
        'w-full h-full z-0',
        isDrawing && 'drawing-mode',
        className
      )}
      zoomControl={false}
      doubleClickZoom={!isDrawing}
      attributionControl={false}
    >
      <MapEvents
        onMapReady={handleMapReady}
        handleDrawClick={handleDrawClick}
        handleDrawDoubleClick={handleDrawDoubleClick}
      />

      {/* Base layers */}
      {wmsLayer && (
        <WmsLayer
          url={wmsLayer.url}
          layers={wmsLayer.params?.layers || ''}
          format={wmsLayer.params?.format || 'image/png'}
          transparent={wmsLayer.params?.transparent === 'true'}
          version={wmsLayer.params?.version || '1.3.0'}
          opacity={wmsLayer.opacity}
        />
      )}

      {osmLayer && (
        <WmsLayer
          url={osmLayer.url}
          layers=""
          format=""
          transparent={false}
          version=""
          opacity={osmLayer.opacity}
          isTileLayer
        />
      )}

      {/* AOI feature layers */}
      <AOILayers />
    </LeafletMapContainer>
  );
}

export default MapContainerComponent;
