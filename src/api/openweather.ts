import type { WeatherEntity, OpenWeatherResponse } from '@/types/weather';
import { createHttpClient } from './client';

const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5-minute cache

const openWeatherClient = createHttpClient(API_BASE_URL);
const cache = new Map<string, { data: WeatherEntity; fetchedAt: number }>();

/**
 * Converts raw OpenWeather API payload into domain WeatherEntity model.
 */
function normalizeWeatherData(data: OpenWeatherResponse): WeatherEntity {
  const weatherItem = data.weather[0] || { main: 'Clear', description: 'clear sky', icon: '01d' };
  return {
    id: `${data.name.toLowerCase()}-${data.sys.country.toLowerCase()}`,
    city: data.name,
    country: data.sys.country,
    temp: Math.round(data.main.temp),
    tempMin: Math.round(data.main.temp_min),
    tempMax: Math.round(data.main.temp_max),
    humidity: data.main.humidity,
    mainCondition: weatherItem.main,
    description: weatherItem.description,
    icon: weatherItem.icon,
    timestamp: data.dt ? data.dt * 1000 : Date.now(),
  };
}

/**
 * Maps network and status errors into user-friendly error messages.
 */
function parseWeatherError(error: unknown, city: string, country: string): Error {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('404') || msg.includes('not found')) {
      return new Error(`Location "${city}, ${country.toUpperCase()}" not found. Please check city and country code.`);
    }
    return error;
  }
  return new Error('An unexpected error occurred while fetching weather data.');
}

/**
 * Fetches weather data for a specified city and country code.
 */
export async function fetchWeather(
  city: string,
  country: string,
  options: { forceRefresh?: boolean } = {}
): Promise<WeatherEntity> {
  const trimmedCity = (city ?? '').trim();
  const trimmedCountry = (country ?? '').trim();

  // Fail-fast input validation
  if (!trimmedCity || !trimmedCountry) {
    throw new Error('Please enter both City and Country name.');
  }

  const cacheKey = `${trimmedCity.toLowerCase()},${trimmedCountry.toLowerCase()}`;

  // Return fresh cached data if available
  if (!options.forceRefresh) {
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error('OpenWeather API Key is missing. Please set VITE_OPENWEATHER_API_KEY in your .env file.');
  }

  try {
    const response = await openWeatherClient.get<OpenWeatherResponse>('/weather', {
      params: {
        q: `${trimmedCity},${trimmedCountry}`,
        units: 'metric',
        appid: apiKey,
      },
    });

    const normalized = normalizeWeatherData(response.data);
    cache.set(cacheKey, { data: normalized, fetchedAt: Date.now() });
    return normalized;
  } catch (error) {
    throw parseWeatherError(error, trimmedCity, trimmedCountry);
  }
}
