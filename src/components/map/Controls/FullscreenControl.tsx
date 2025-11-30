import React from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useMapStore } from '@/state/mapStore';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface FullscreenControlProps {
  className?: string;
}

export function FullscreenControl({ className }: FullscreenControlProps) {
  const { isFullscreen, toggleFullscreen } = useMapStore();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="secondary"
          size="icon"
          onClick={toggleFullscreen}
          className={`map-control-btn ${className}`}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        <p>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</p>
      </TooltipContent>
    </Tooltip>
  );
}

export default FullscreenControl;
