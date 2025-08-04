import React from 'react';
import { TimelineSlider } from '@/components/TimelineSlider';
import { MapContainer } from '@/components/MapContainer';
import { Sidebar } from '@/components/Sidebar';
import { useWeatherData } from '@/hooks/useWeatherData';
import { useWeatherStore } from '@/store/weatherStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Cloud, MapPin, Calendar } from 'lucide-react';

const Index = () => {
  const { isLoading } = useWeatherData();
  const { polygons, timeline } = useWeatherStore();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <Cloud className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  Weather Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">
                  Interactive weather visualization with polygon analysis
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <Badge variant="secondary">{polygons.length} Polygons</Badge>
              </div>
              
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Badge variant="outline">
                  {timeline.mode === 'single' ? 'Single Time' : 'Time Range'}
                </Badge>
              </div>
              
              {isLoading && (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Loading data...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-8rem)]">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Sidebar />
          </div>
          
          {/* Map and Timeline */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            {/* Timeline */}
            <div className="flex-shrink-0">
              <TimelineSlider />
            </div>
            
            {/* Map */}
            <div className="flex-1 min-h-[400px]">
              <MapContainer />
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <footer className="border-t bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>Open-Meteo API Integration</span>
              <span>•</span>
              <span>Real-time Weather Data</span>
              <span>•</span>
              <span>Interactive Polygon Analysis</span>
            </div>
            
            <div className="flex items-center gap-4">
              <span>Built with React + TypeScript</span>
              <span>•</span>
              <span>Mapbox GL JS</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
