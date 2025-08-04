export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Polygon {
  id: string;
  name: string;
  coordinates: Coordinates[];
  dataSource: string;
  color?: string;
  currentValue?: number;
  thresholds: ColorThreshold[];
}

export interface ColorThreshold {
  id: string;
  min: number;
  max: number;
  color: string;
  label: string;
}

export interface TimelineState {
  mode: 'single' | 'range';
  currentTime: Date;
  startTime?: Date;
  endTime?: Date;
  minDate: Date;
  maxDate: Date;
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  hourly: {
    time: string[];
    temperature_2m: number[];
  };
}

export interface DataSource {
  id: string;
  name: string;
  parameter: string;
  unit: string;
  fetchFunction: (coordinates: Coordinates, startDate: string, endDate: string) => Promise<WeatherData>;
}

export interface MapState {
  center: Coordinates;
  zoom: number;
  drawMode: boolean;
}