import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { useMap } from '@/hooks/useMap';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ZoomControlProps {
  className?: string;
}

export function ZoomControl({ className }: ZoomControlProps) {
  const { zoomIn, zoomOut, zoom } = useMap();

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            onClick={zoomIn}
            className="map-control-btn"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>Zoom In</p>
        </TooltipContent>
      </Tooltip>

      <div className="flex items-center justify-center h-8 text-xs text-muted-foreground font-mono">
        {zoom}
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            onClick={zoomOut}
            className="map-control-btn"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>Zoom Out</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export default ZoomControl;
