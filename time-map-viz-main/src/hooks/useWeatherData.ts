import { useEffect, useCallback } from 'react';
import { useWeatherStore } from '@/store/weatherStore';
import { WeatherApiService } from '@/services/weatherApi';
import { ColorThreshold } from '@/types/weather';

export const useWeatherData = () => {
  const {
    polygons,
    timeline,
    updatePolygon,
    setLoading,
  } = useWeatherStore();

  const getPolygonColor = useCallback((temperature: number, thresholds: ColorThreshold[]): string => {
    for (const threshold of thresholds) {
      if (temperature >= threshold.min && (threshold.max === Infinity || temperature < threshold.max)) {
        return threshold.color;
      }
    }
    return thresholds[0]?.color || '#3b82f6';
  }, []);

  const fetchPolygonData = useCallback(async () => {
    if (polygons.length === 0) return;

    setLoading(true);
    
    try {
      const promises = polygons.map(async (polygon) => {
        const centroid = WeatherApiService.calculatePolygonCentroid(polygon.coordinates);
        
        try {
          let temperature: number;
          
          if (timeline.mode === 'single') {
            // For single time, fetch data for that specific time
            const data = await WeatherApiService.fetchTemperatureData(
              centroid,
              timeline.currentTime,
              timeline.currentTime
            );
            temperature = WeatherApiService.getAverageTemperature(data);
          } else {
            // For range, fetch data for the entire range and calculate average
            const data = await WeatherApiService.fetchTemperatureData(
              centroid,
              timeline.startTime || timeline.currentTime,
              timeline.endTime || timeline.currentTime
            );
            temperature = WeatherApiService.getAverageTemperature(
              data,
              timeline.startTime,
              timeline.endTime
            );
          }

          const color = getPolygonColor(temperature, polygon.thresholds);
          
          updatePolygon(polygon.id, {
            currentValue: temperature,
            color: color,
          });
        } catch (error) {
          console.error(`Failed to fetch data for polygon ${polygon.id}:`, error);
          // Set a default temperature if API fails
          const defaultTemp = 20;
          const color = getPolygonColor(defaultTemp, polygon.thresholds);
          
          updatePolygon(polygon.id, {
            currentValue: defaultTemp,
            color: color,
          });
        }
      });

      await Promise.all(promises);
    } catch (error) {
      console.error('Failed to fetch weather data:', error);
    } finally {
      setLoading(false);
    }
  }, [polygons, timeline, updatePolygon, setLoading, getPolygonColor]);

  // Fetch data when timeline or polygons change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchPolygonData();
    }, 500); // Debounce API calls

    return () => clearTimeout(timeoutId);
  }, [fetchPolygonData]);

  return {
    fetchPolygonData,
    isLoading: useWeatherStore((state) => state.isLoading),
  };
};