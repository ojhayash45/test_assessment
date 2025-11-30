import React from 'react';
import { Pentagon, X, Check } from 'lucide-react';
import { useDraw } from '@/hooks/useDraw';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface DrawPolygonProps {
  className?: string;
}

export function DrawPolygon({ className }: DrawPolygonProps) {
  const { drawMode, startDrawing, completePolygon, cancelDrawing, canComplete } = useDraw();
  const isActive = drawMode === 'polygon';

  if (isActive) {
    return (
      <div className={cn('flex flex-col gap-1', className)}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              onClick={completePolygon}
              disabled={!canComplete}
              className={cn('map-control-btn', canComplete && 'bg-success hover:bg-success/90 text-success-foreground')}
              aria-label="Complete polygon"
            >
              <Check className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Complete Polygon (or double-click)</p>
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
          onClick={() => startDrawing('polygon')}
          className={cn('map-control-btn', className)}
          aria-label="Draw polygon"
        >
          <Pentagon className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        <p>Draw Polygon</p>
      </TooltipContent>
    </Tooltip>
  );
}

export default DrawPolygon;
