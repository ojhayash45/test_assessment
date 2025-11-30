import React from 'react';
import { Layers, Home, Crosshair } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { useMapStore } from '@/state/mapStore';
import { useMap } from '@/hooks/useMap';
import { MAP_CONFIG } from '@/config/map-config';
import { ZoomControl } from '@/components/map/Controls/ZoomControl';
import { FullscreenControl } from '@/components/map/Controls/FullscreenControl';
import { DrawPolygon } from '@/components/map/DrawTools/DrawPolygon';
import { DrawPoint } from '@/components/map/DrawTools/DrawPoint';

export function MapControls() {
  const { toggleLayerPanel, layerPanelOpen, sidebarOpen } = useMapStore();
  const { flyTo, map } = useMap();

  const handleResetView = () => {
    flyTo(MAP_CONFIG.defaultCenter, MAP_CONFIG.defaultZoom);
  };

  const handleLocateUser = () => {
    if (!map) return;
    
    map.locate({ setView: true, maxZoom: 16 });
  };

  return (
    <div className="absolute right-4 bottom-4 flex flex-col gap-2 z-[1000]">
      {/* Drawing tools (only show if sidebar is closed) */}
      {!sidebarOpen && (
        <div className="floating-toolbar mb-2">
          <DrawPolygon />
          <Separator className="my-1" />
          <DrawPoint />
        </div>
      )}

      {/* Main controls */}
      <div className="floating-toolbar">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              onClick={toggleLayerPanel}
              className={`map-control-btn ${layerPanelOpen ? 'active' : ''}`}
              aria-label="Toggle layer panel"
            >
              <Layers className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Layers</p>
          </TooltipContent>
        </Tooltip>

        <Separator className="my-1" />

        <ZoomControl />

        <Separator className="my-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              onClick={handleResetView}
              className="map-control-btn"
              aria-label="Reset view"
            >
              <Home className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Reset View</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              onClick={handleLocateUser}
              className="map-control-btn"
              aria-label="Find my location"
            >
              <Crosshair className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>My Location</p>
          </TooltipContent>
        </Tooltip>

        <FullscreenControl />
      </div>
    </div>
  );
}

export default MapControls;
