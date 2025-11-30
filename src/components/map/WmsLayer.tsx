import React from 'react';
import { TileLayer, WMSTileLayer } from 'react-leaflet';

interface WmsLayerProps {
  url: string;
  layers: string;
  format: string;
  transparent: boolean;
  version: string;
  opacity?: number;
  isTileLayer?: boolean;
}

export function WmsLayer({
  url,
  layers,
  format,
  transparent,
  version,
  opacity = 1,
  isTileLayer = false,
}: WmsLayerProps) {
  if (isTileLayer) {
    return (
      <TileLayer
        url={url}
        opacity={opacity}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
    );
  }

  return (
    <WMSTileLayer
      url={url}
      layers={layers}
      format={format}
      transparent={transparent}
      version={version}
      opacity={opacity}
      attribution='&copy; <a href="https://www.bezreg-koeln.nrw.de/geobasis-nrw">Geobasis NRW</a>'
    />
  );
}

export default WmsLayer;
