import React from 'react';
import { 
  Pentagon, 
  MapPin, 
  Search, 
  Layers, 
  Download, 
  Trash2,
  Eye,
  EyeOff,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useMapStore } from '@/state/mapStore';
import { useAOIStore } from '@/state/aoiStore';
import { useDraw } from '@/hooks/useDraw';
import { usePersist } from '@/hooks/usePersist';
import { cn } from '@/lib/utils';
import { SearchBar } from './SearchBar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function Sidebar() {
  const { sidebarOpen, toggleLayerPanel, layerPanelOpen } = useMapStore();
  const { features, selectedFeatureId, selectFeature, toggleFeatureVisibility, deleteFeature, clearAllFeatures } = useAOIStore();
  const { startDrawing, drawMode, cancelDrawing } = useDraw();
  const { exportToGeoJSON, hasPersistedData } = usePersist();

  if (!sidebarOpen) return null;

  return (
    <aside className="w-72 h-full flex flex-col bg-card border-r border-border animate-slide-in-left">
      {/* Search */}
      <div className="p-4">
        <SearchBar />
      </div>

      <Separator />

      {/* Drawing Tools */}
      <div className="p-4">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Drawing Tools</h3>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={drawMode === 'polygon' ? 'default' : 'secondary'}
            size="sm"
            className="justify-start gap-2"
            onClick={() => drawMode === 'polygon' ? cancelDrawing() : startDrawing('polygon')}
          >
            <Pentagon className="h-4 w-4" />
            Polygon
          </Button>
          <Button
            variant={drawMode === 'point' ? 'default' : 'secondary'}
            size="sm"
            className="justify-start gap-2"
            onClick={() => drawMode === 'point' ? cancelDrawing() : startDrawing('point')}
          >
            <MapPin className="h-4 w-4" />
            Point
          </Button>
        </div>
        {drawMode !== 'none' && (
          <p className="text-xs text-accent mt-2 animate-fade-in">
            {drawMode === 'polygon' 
              ? 'Click to add points, double-click to finish' 
              : 'Click on the map to place a point'}
          </p>
        )}
      </div>

      <Separator />

      {/* Layer Toggle */}
      <div className="p-4">
        <Button
          variant="ghost"
          className="w-full justify-between"
          onClick={toggleLayerPanel}
        >
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            <span>Layers</span>
          </div>
          <ChevronRight className={cn('h-4 w-4 transition-transform', layerPanelOpen && 'rotate-90')} />
        </Button>
      </div>

      <Separator />

      {/* AOI Features List */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="p-4 pb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium text-muted-foreground">
            Features ({features.length})
          </h3>
          {features.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 text-destructive hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all features?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all {features.length} features. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={clearAllFeatures} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        <ScrollArea className="flex-1 px-4">
          {features.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <Pentagon className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No features yet</p>
              <p className="text-xs mt-1">Use drawing tools to create AOIs</p>
            </div>
          ) : (
            <div className="space-y-2 pb-4">
              {features.map((feature) => (
                <div
                  key={feature.id}
                  className={cn(
                    'aoi-item group',
                    selectedFeatureId === feature.id && 'selected'
                  )}
                  onClick={() => selectFeature(feature.id)}
                >
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: feature.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{feature.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{feature.type}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFeatureVisibility(feature.id);
                      }}
                    >
                      {feature.visible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFeature(feature.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Export Actions */}
      {hasPersistedData && (
        <>
          <Separator />
          <div className="p-4">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-center gap-2"
              onClick={exportToGeoJSON}
            >
              <Download className="h-4 w-4" />
              Export GeoJSON
            </Button>
          </div>
        </>
      )}
    </aside>
  );
}

export default Sidebar;
