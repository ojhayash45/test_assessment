import React, { useMemo } from 'react';
import { Polygon, CircleMarker, Popup, useMap } from 'react-leaflet';
import type { LatLngExpression } from 'leaflet';
import { useAOIStore } from '@/state/aoiStore';
import { calculatePolygonArea, formatArea, formatCoordinates } from '@/utils/map-utils';
import type { AOIFeature } from '@/utils/types';

interface AOIPopupProps {
  feature: AOIFeature;
  onEdit?: () => void;
  onDelete?: () => void;
}

function AOIPopup({ feature, onDelete }: AOIPopupProps) {
  const area = useMemo(() => {
    if (feature.type === 'polygon' && Array.isArray(feature.coordinates[0])) {
      const coords = (feature.coordinates as [number, number][]).map(
        ([lat, lng]) => ({ lat, lng } as L.LatLng)
      );
      return calculatePolygonArea(coords);
    }
    return 0;
  }, [feature]);

  const coords = useMemo(() => {
    if (feature.type === 'point') {
      const [lat, lng] = feature.coordinates as [number, number];
      return formatCoordinates(lat, lng, 4);
    }
    return null;
  }, [feature]);

  return (
    <Popup>
      <div className="min-w-[180px]">
        <h4 className="font-semibold text-foreground mb-2">{feature.name}</h4>
        <div className="text-sm text-muted-foreground space-y-1">
          <p>Type: {feature.type}</p>
          {area > 0 && <p>Area: {formatArea(area)}</p>}
          {coords && <p>Location: {coords}</p>}
          <p>Created: {new Date(feature.createdAt).toLocaleDateString()}</p>
        </div>
        {onDelete && (
          <button
            onClick={onDelete}
            className="mt-3 text-xs text-destructive hover:text-destructive/80 transition-colors"
          >
            Delete Feature
          </button>
        )}
      </div>
    </Popup>
  );
}

interface AOIFeatureLayerProps {
  feature: AOIFeature;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function AOIFeatureLayer({ feature, isSelected, onSelect, onDelete }: AOIFeatureLayerProps) {
  const map = useMap();

  if (!feature.visible) return null;

  if (feature.type === 'point') {
    const coords = feature.coordinates as [number, number];
    return (
      <CircleMarker
        center={coords as LatLngExpression}
        radius={isSelected ? 10 : 8}
        pathOptions={{
          fillColor: feature.color,
          fillOpacity: 0.8,
          color: isSelected ? '#ffffff' : feature.color,
          weight: isSelected ? 3 : 2,
        }}
        eventHandlers={{
          click: onSelect,
        }}
      >
        <AOIPopup feature={feature} onDelete={onDelete} />
      </CircleMarker>
    );
  }

  if (feature.type === 'polygon') {
    const coords = feature.coordinates as [number, number][];
    return (
      <Polygon
        positions={coords as LatLngExpression[]}
        pathOptions={{
          fillColor: feature.color,
          fillOpacity: 0.3,
          color: isSelected ? '#ffffff' : feature.color,
          weight: isSelected ? 3 : 2,
        }}
        eventHandlers={{
          click: onSelect,
        }}
      >
        <AOIPopup feature={feature} onDelete={onDelete} />
      </Polygon>
    );
  }

  return null;
}

export function AOILayers() {
  const { features, selectedFeatureId, selectFeature, deleteFeature } = useAOIStore();

  return (
    <>
      {features.map((feature) => (
        <AOIFeatureLayer
          key={feature.id}
          feature={feature}
          isSelected={feature.id === selectedFeatureId}
          onSelect={() => selectFeature(feature.id)}
          onDelete={() => deleteFeature(feature.id)}
        />
      ))}
    </>
  );
}

export default AOILayers;
