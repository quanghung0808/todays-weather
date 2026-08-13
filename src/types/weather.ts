/**
 * Normalized Weather entity used across application components
 */
export interface WeatherEntity {
  id: string;
  city: string;
  country: string;
  lat?: number;
  lon?: number;
  temp: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  mainCondition: string;
  description: string;
  icon: string;
  timestamp: number;
}

/**
 * Search history record item stored in state and localStorage
 */
export interface HistoryRecord {
  id: string;
  city: string;
  country: string;
  searchedAt: number;
  weather: WeatherEntity;
}

/**
 * Geocoding API location search result
 */
export interface GeoLocationSearchResult {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

/**
 * Complete raw response interface from OpenWeather Current Weather Data API
 */
export interface OpenWeatherResponse {
  coord: {
    lon: number;
    lat: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gutter?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise?: number;
    sunset?: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number | string;
}
