import React, { useEffect, useState } from 'react';
import { useMapStore } from '@/state/mapStore';
import { useAOIStore } from '@/state/aoiStore';
import { formatCoordinates } from '@/utils/map-utils';
import { cn } from '@/lib/utils';

export function StatusBar() {
  const { map, zoom, drawMode } = useMapStore();
  const { features } = useAOIStore();
  const [cursorPosition, setCursorPosition] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!map) return;

    const handleMouseMove = (e: L.LeafletMouseEvent) => {
      setCursorPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    };

    const handleMouseOut = () => {
      setCursorPosition(null);
    };

    map.on('mousemove', handleMouseMove);
    map.on('mouseout', handleMouseOut);

    return () => {
      map.off('mousemove', handleMouseMove);
      map.off('mouseout', handleMouseOut);
    };
  }, [map]);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-8 flex items-center justify-between px-4 bg-card/80 backdrop-blur-sm border-t border-border text-xs text-muted-foreground z-[999]">
      <div className="flex items-center gap-4">
        {drawMode !== 'none' && (
          <div className="flex items-center gap-2 text-accent animate-pulse">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="capitalize">{drawMode} mode active</span>
          </div>
        )}
        
        <span className="hidden sm:inline">
          Features: <span className="text-foreground font-medium">{features.length}</span>
        </span>
      </div>

      <div className="flex items-center gap-4">
        {cursorPosition && (
          <span className="font-mono">
            {formatCoordinates(cursorPosition.lat, cursorPosition.lng, 6)}
          </span>
        )}
        
        <span className="hidden sm:inline">
          Zoom: <span className="text-foreground font-medium">{zoom}</span>
        </span>
        
        <span className="hidden md:inline text-muted-foreground/60">
          EPSG:4326 (WGS84)
        </span>
      </div>
    </div>
  );
}

export default StatusBar;
