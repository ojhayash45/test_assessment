import React from 'react';
import { MapPin, X } from 'lucide-react';
import { useDraw } from '@/hooks/useDraw';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface DrawPointProps {
  className?: string;
}

export function DrawPoint({ className }: DrawPointProps) {
  const { drawMode, startDrawing, cancelDrawing } = useDraw();
  const isActive = drawMode === 'point';

  if (isActive) {
    return (
      <div className={cn('flex flex-col gap-1', className)}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="map-control-btn active"
              aria-label="Place point on map"
            >
              <MapPin className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Click on map to place point</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              onClick={cancelDrawing}
              className="map-control-btn hover:bg-destructive hover:text-destructive-foreground"
              aria-label="Cancel drawing"
            >
              <X className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Cancel</p>
          </TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="secondary"
          size="icon"
          onClick={() => startDrawing('point')}
          className={cn('map-control-btn', className)}
          aria-label="Draw point"
        >
          <MapPin className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        <p>Add Point</p>
      </TooltipContent>
    </Tooltip>
  );
}

export default DrawPoint;
