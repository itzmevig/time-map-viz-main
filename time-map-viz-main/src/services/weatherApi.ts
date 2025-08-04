import axios from 'axios';
import { Coordinates, WeatherData } from '@/types/weather';
import { format } from 'date-fns';

const OPEN_METEO_API = 'https://archive-api.open-meteo.com/v1/archive';

export class WeatherApiService {
  static async fetchTemperatureData(
    coordinates: Coordinates,
    startDate: Date,
    endDate: Date
  ): Promise<WeatherData> {
    try {
      const params = {
        latitude: coordinates.lat,
        longitude: coordinates.lng,
        start_date: format(startDate, 'yyyy-MM-dd'),
        end_date: format(endDate, 'yyyy-MM-dd'),
        hourly: 'temperature_2m',
        timezone: 'UTC'
      };

      const response = await axios.get(OPEN_METEO_API, { params });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch weather data:', error);
      throw new Error('Failed to fetch weather data');
    }
  }

  static async getCurrentTemperature(coordinates: Coordinates): Promise<number> {
    try {
      const now = new Date();
      const data = await this.fetchTemperatureData(coordinates, now, now);
      
      if (data.hourly?.temperature_2m?.length > 0) {
        return data.hourly.temperature_2m[data.hourly.temperature_2m.length - 1];
      }
      
      throw new Error('No temperature data available');
    } catch (error) {
      console.error('Failed to fetch current temperature:', error);
      return 20; // Default fallback temperature
    }
  }

  static calculatePolygonCentroid(coordinates: Coordinates[]): Coordinates {
    if (coordinates.length === 0) {
      return { lat: 0, lng: 0 };
    }

    const sum = coordinates.reduce(
      (acc, coord) => ({
        lat: acc.lat + coord.lat,
        lng: acc.lng + coord.lng,
      }),
      { lat: 0, lng: 0 }
    );

    return {
      lat: sum.lat / coordinates.length,
      lng: sum.lng / coordinates.length,
    };
  }

  static getAverageTemperature(
    data: WeatherData,
    startTime?: Date,
    endTime?: Date
  ): number {
    if (!data.hourly?.temperature_2m?.length) {
      return 20; // Default temperature
    }

    if (!startTime || !endTime) {
      // Return latest temperature for single time selection
      return data.hourly.temperature_2m[data.hourly.temperature_2m.length - 1];
    }

    // Calculate average for time range
    const temperatures = data.hourly.temperature_2m.filter((_, index) => {
      const timeStr = data.hourly.time[index];
      const time = new Date(timeStr);
      return time >= startTime && time <= endTime;
    });

    if (temperatures.length === 0) {
      return data.hourly.temperature_2m[data.hourly.temperature_2m.length - 1];
    }

    return temperatures.reduce((sum, temp) => sum + temp, 0) / temperatures.length;
  }
}