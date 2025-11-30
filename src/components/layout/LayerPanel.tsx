import React from 'react';
import { X, Eye, EyeOff, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useMapStore } from '@/state/mapStore';
import { cn } from '@/lib/utils';

export function LayerPanel() {
  const { layerPanelOpen, toggleLayerPanel, layers, toggleLayer, setLayerOpacity } = useMapStore();

  if (!layerPanelOpen) return null;

  return (
    <div className="absolute right-4 top-4 w-72 glass-panel z-[1000] animate-scale-in">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          <h3 className="font-medium">Layer Management</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={toggleLayerPanel} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-4 space-y-4">
        {layers.map((layer) => (
          <div key={layer.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Switch
                  id={`layer-${layer.id}`}
                  checked={layer.visible}
                  onCheckedChange={() => toggleLayer(layer.id)}
                />
                <Label 
                  htmlFor={`layer-${layer.id}`} 
                  className={cn(
                    'text-sm cursor-pointer',
                    !layer.visible && 'text-muted-foreground'
                  )}
                >
                  {layer.name}
                </Label>
              </div>
              {layer.visible ? (
                <Eye className="h-4 w-4 text-muted-foreground" />
              ) : (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              )}
            </div>

            {layer.visible && (
              <div className="pl-10 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Opacity</span>
                  <span>{Math.round(layer.opacity * 100)}%</span>
                </div>
                <Slider
                  value={[layer.opacity * 100]}
                  onValueChange={([value]) => setLayerOpacity(layer.id, value / 100)}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 pt-0">
        <div className="p-3 rounded-lg bg-secondary/50 text-xs text-muted-foreground">
          <p className="font-medium mb-1">NRW DOP Layer</p>
          <p>High-resolution aerial imagery from Geobasis NRW. Updated annually.</p>
        </div>
      </div>
    </div>
  );
}

export default LayerPanel;
