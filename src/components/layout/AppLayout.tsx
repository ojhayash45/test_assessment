import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { LayerPanel } from './LayerPanel';
import { MapControls } from './MapControls';
import { MapContainerComponent } from '@/components/map/MapContainer';
import { StatusBar } from './StatusBar';

interface AppLayoutProps {
  children?: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-background">
      <Header />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 relative overflow-hidden">
          <MapContainerComponent className="absolute inset-0" />
          <LayerPanel />
          <MapControls />
          <StatusBar />
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
