import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Polygon, TimelineState, MapState, DataSource, ColorThreshold, Coordinates } from '@/types/weather';
import { addDays, subDays } from 'date-fns';

interface WeatherStore {
  // Timeline state
  timeline: TimelineState;
  setTimelineMode: (mode: 'single' | 'range') => void;
  setCurrentTime: (time: Date) => void;
  setTimeRange: (start: Date, end: Date) => void;

  // Map state
  map: MapState;
  setMapCenter: (center: Coordinates) => void;
  setMapZoom: (zoom: number) => void;
  setDrawMode: (enabled: boolean) => void;

  // Polygons
  polygons: Polygon[];
  addPolygon: (polygon: Omit<Polygon, 'id'>) => void;
  updatePolygon: (id: string, updates: Partial<Polygon>) => void;
  deletePolygon: (id: string) => void;
  clearPolygons: () => void;

  // Data sources
  dataSources: DataSource[];
  selectedDataSource: string;
  setSelectedDataSource: (sourceId: string) => void;

  // Default thresholds
  defaultThresholds: ColorThreshold[];
  setDefaultThresholds: (thresholds: ColorThreshold[]) => void;

  // Loading states
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

const defaultThresholds: ColorThreshold[] = [
  { id: '1', min: -Infinity, max: 10, color: '#3b82f6', label: 'Cold (< 10°C)' },
  { id: '2', min: 10, max: 25, color: '#10b981', label: 'Mild (10-25°C)' },
  { id: '3', min: 25, max: Infinity, color: '#ef4444', label: 'Hot (> 25°C)' },
];

export const useWeatherStore = create<WeatherStore>()(
  persist(
    (set, get) => ({
      // Timeline initial state
      timeline: {
        mode: 'single',
        currentTime: new Date(),
        minDate: subDays(new Date(), 15),
        maxDate: addDays(new Date(), 15),
      },

      setTimelineMode: (mode) =>
        set((state) => ({
          timeline: { ...state.timeline, mode },
        })),

      setCurrentTime: (time) =>
        set((state) => ({
          timeline: { ...state.timeline, currentTime: time },
        })),

      setTimeRange: (startTime, endTime) =>
        set((state) => ({
          timeline: { ...state.timeline, startTime, endTime },
        })),

      // Map initial state
      map: {
        center: { lat: 52.5200, lng: 13.4050 }, // Berlin
        zoom: 10,
        drawMode: false,
      },

      setMapCenter: (center) =>
        set((state) => ({
          map: { ...state.map, center },
        })),

      setMapZoom: (zoom) =>
        set((state) => ({
          map: { ...state.map, zoom },
        })),

      setDrawMode: (enabled) =>
        set((state) => ({
          map: { ...state.map, drawMode: enabled },
        })),

      // Polygons
      polygons: [],

      addPolygon: (polygon) =>
        set((state) => ({
          polygons: [
            ...state.polygons,
            {
              ...polygon,
              id: `polygon-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              thresholds: polygon.thresholds.length > 0 ? polygon.thresholds : defaultThresholds,
            },
          ],
        })),

      updatePolygon: (id, updates) =>
        set((state) => ({
          polygons: state.polygons.map((polygon) =>
            polygon.id === id ? { ...polygon, ...updates } : polygon
          ),
        })),

      deletePolygon: (id) =>
        set((state) => ({
          polygons: state.polygons.filter((polygon) => polygon.id !== id),
        })),

      clearPolygons: () => set({ polygons: [] }),

      // Data sources
      dataSources: [
        {
          id: 'open-meteo-temp',
          name: 'Temperature (Open-Meteo)',
          parameter: 'temperature_2m',
          unit: '°C',
          fetchFunction: async () => ({ latitude: 0, longitude: 0, hourly: { time: [], temperature_2m: [] } }),
        },
      ],

      selectedDataSource: 'open-meteo-temp',
      setSelectedDataSource: (sourceId) => set({ selectedDataSource: sourceId }),

      // Default thresholds
      defaultThresholds,
      setDefaultThresholds: (thresholds) => set({ defaultThresholds: thresholds }),

      // Loading
      isLoading: false,
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'weather-dashboard-store',
      partialize: (state) => ({
        polygons: state.polygons,
        timeline: state.timeline,
        map: state.map,
        selectedDataSource: state.selectedDataSource,
        defaultThresholds: state.defaultThresholds,
      }),
    }
  )
);