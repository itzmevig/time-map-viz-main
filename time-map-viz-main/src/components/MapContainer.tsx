import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import { useWeatherStore } from '@/store/weatherStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MapPin, Crosshair, Trash2, Edit3 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Coordinates } from '@/types/weather';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';

// You'll need to set your Mapbox token here
const MAPBOX_TOKEN = 'pk.eyJ1IjoidmlnbmVzaG1hcyIsImEiOiJjbWR4OWsxNjAwbmZsMmpzYzJyNmZmZnhkIn0.eeB52Lfcmm1woLWBSlNyqw'; // Replace with actual token

export const MapContainer: React.FC = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const draw = useRef<MapboxDraw | null>(null);
  const [mapboxToken, setMapboxToken] = useState(MAPBOX_TOKEN);
  const [showTokenDialog, setShowTokenDialog] = useState(!MAPBOX_TOKEN || MAPBOX_TOKEN.includes('example'));

  const {
    map: mapState,
    polygons,
    setMapCenter,
    setMapZoom,
    setDrawMode,
    addPolygon,
    deletePolygon,
    defaultThresholds,
    selectedDataSource,
  } = useWeatherStore();

  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || mapboxToken.includes('example')) return;

    // Initialize map
    mapboxgl.accessToken = mapboxToken;
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [mapState.center.lng, mapState.center.lat],
      zoom: mapState.zoom,
      pitch: 0,
    });

    // Add navigation controls
    map.current.addControl(
      new mapboxgl.NavigationControl(),
      'top-right'
    );

    // Initialize drawing tools
    draw.current = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true,
      },
      defaultMode: 'simple_select',
      styles: [
        {
          id: 'gl-draw-polygon-fill-inactive',
          type: 'fill',
          filter: ['all', ['==', 'active', 'false'], ['==', '$type', 'Polygon']],
          paint: {
            'fill-color': 'hsl(var(--primary))',
            'fill-opacity': 0.6,
          },
        },
        {
          id: 'gl-draw-polygon-stroke-inactive',
          type: 'line',
          filter: ['all', ['==', 'active', 'false'], ['==', '$type', 'Polygon']],
          paint: {
            'line-color': 'hsl(var(--primary))',
            'line-width': 3,
          },
        },
        {
          id: 'gl-draw-polygon-fill-active',
          type: 'fill',
          filter: ['all', ['==', 'active', 'true'], ['==', '$type', 'Polygon']],
          paint: {
            'fill-color': 'hsl(var(--primary-glow))',
            'fill-opacity': 0.4,
          },
        },
        {
          id: 'gl-draw-polygon-stroke-active',
          type: 'line',
          filter: ['all', ['==', 'active', 'true'], ['==', '$type', 'Polygon']],
          paint: {
            'line-color': 'hsl(var(--primary-glow))',
            'line-width': 3,
          },
        },
      ],
    });

    map.current.addControl(draw.current, 'top-left');

    // Event listeners
    map.current.on('moveend', () => {
      if (map.current) {
        const center = map.current.getCenter();
        const zoom = map.current.getZoom();
        setMapCenter({ lat: center.lat, lng: center.lng });
        setMapZoom(zoom);
      }
    });

    map.current.on('draw.create', (e: any) => {
      const feature = e.features[0];
      if (feature.geometry.type === 'Polygon') {
        const coordinates = feature.geometry.coordinates[0].map((coord: number[]) => ({
          lat: coord[1],
          lng: coord[0],
        }));

        // Validate polygon (3-12 points)
        if (coordinates.length < 3 || coordinates.length > 12) {
          toast({
            title: 'Invalid Polygon',
            description: 'Polygons must have between 3 and 12 points.',
            variant: 'destructive',
          });
          draw.current?.delete(feature.id);
          return;
        }

        addPolygon({
          name: `Polygon ${polygons.length + 1}`,
          coordinates: coordinates.slice(0, -1), // Remove duplicate last point
          dataSource: selectedDataSource,
          thresholds: defaultThresholds,
        });

        draw.current?.delete(feature.id);
        setDrawMode(false);
        
        toast({
          title: 'Polygon Created',
          description: 'New polygon added to the map.',
        });
      }
    });

    return () => {
      map.current?.remove();
    };
  }, [mapboxToken]);

  // Update polygon colors when polygons change
  useEffect(() => {
    if (!map.current) return;

    // Remove existing polygon layers
    if (map.current.getLayer('polygons-fill')) {
      map.current.removeLayer('polygons-fill');
    }
    if (map.current.getLayer('polygons-stroke')) {
      map.current.removeLayer('polygons-stroke');
    }
    if (map.current.getSource('polygons')) {
      map.current.removeSource('polygons');
    }

    if (polygons.length === 0) return;

    // Create GeoJSON from polygons
    const geojson = {
      type: 'FeatureCollection' as const,
      features: polygons.map((polygon) => ({
        type: 'Feature' as const,
        properties: {
          id: polygon.id,
          color: polygon.color || '#3b82f6',
          name: polygon.name,
        },
        geometry: {
          type: 'Polygon' as const,
          coordinates: [
            [...polygon.coordinates.map(coord => [coord.lng, coord.lat]), 
             [polygon.coordinates[0].lng, polygon.coordinates[0].lat]]
          ],
        },
      })),
    };

    map.current.addSource('polygons', {
      type: 'geojson',
      data: geojson,
    });

    map.current.addLayer({
      id: 'polygons-fill',
      type: 'fill',
      source: 'polygons',
      paint: {
        'fill-color': ['get', 'color'],
        'fill-opacity': 0.6,
      },
    });

    map.current.addLayer({
      id: 'polygons-stroke',
      type: 'line',
      source: 'polygons',
      paint: {
        'line-color': ['get', 'color'],
        'line-width': 2,
      },
    });

    // Add click handler for polygons
    map.current.on('click', 'polygons-fill', (e) => {
      const feature = e.features?.[0];
      if (feature) {
        const polygonId = feature.properties?.id;
        const polygon = polygons.find(p => p.id === polygonId);
        
        if (polygon) {
          new mapboxgl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(`
              <div class="p-2">
                <h3 class="font-semibold">${polygon.name}</h3>
                <p class="text-sm">Temperature: ${polygon.currentValue?.toFixed(1) || 'Loading...'}°C</p>
                <p class="text-sm">Data Source: ${polygon.dataSource}</p>
              </div>
            `)
            .addTo(map.current!);
        }
      }
    });

    // Change cursor on hover
    map.current.on('mouseenter', 'polygons-fill', () => {
      if (map.current) map.current.getCanvas().style.cursor = 'pointer';
    });

    map.current.on('mouseleave', 'polygons-fill', () => {
      if (map.current) map.current.getCanvas().style.cursor = '';
    });
  }, [polygons]);

  const handleStartDrawing = () => {
    if (draw.current) {
      draw.current.changeMode('draw_polygon');
      setDrawMode(true);
      toast({
        title: 'Drawing Mode',
        description: 'Click to start drawing a polygon. Click first point again to finish.',
      });
    }
  };

  const handleCenterReset = () => {
    if (map.current) {
      map.current.flyTo({
        center: [mapState.center.lng, mapState.center.lat],
        zoom: mapState.zoom,
        duration: 1000,
      });
    }
  };

  const handleTokenSubmit = () => {
    if (mapboxToken && !mapboxToken.includes('example')) {
      setShowTokenDialog(false);
      // Force re-render of map
      window.location.reload();
    } else {
      toast({
        title: 'Invalid Token',
        description: 'Please enter a valid Mapbox access token.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <Dialog open={showTokenDialog} onOpenChange={setShowTokenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mapbox Access Token Required</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              To use the map, please enter your Mapbox access token. You can get one at{' '}
              <a href="https://mapbox.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                mapbox.com
              </a>
            </p>
            <Input
              type="text"
              placeholder="pk.eyJ1IjoieW91ciIsImEiOiJ0b2tlbiJ9..."
              value={mapboxToken}
              onChange={(e) => setMapboxToken(e.target.value)}
            />
            <Button onClick={handleTokenSubmit} className="w-full">
              Save Token
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Card className="relative h-full overflow-hidden">
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Map Controls */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <Button
            onClick={handleStartDrawing}
            className="shadow-lg"
            disabled={mapState.drawMode}
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Draw Polygon
          </Button>
          
          <Button
            variant="outline"
            onClick={handleCenterReset}
            className="shadow-lg"
          >
            <Crosshair className="h-4 w-4 mr-2" />
            Center
          </Button>
        </div>

        {/* Map Info */}
        <div className="absolute bottom-4 left-4">
          <Card className="p-2 bg-card/90 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>
                {mapState.center.lat.toFixed(4)}, {mapState.center.lng.toFixed(4)}
              </span>
              <span>•</span>
              <span>Zoom: {mapState.zoom.toFixed(1)}</span>
            </div>
          </Card>
        </div>
      </Card>
    </>
  );
};