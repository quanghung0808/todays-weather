import type { WeatherEntity, OpenWeatherResponse, GeoLocationSearchResult } from '@/types/weather';
import { createHttpClient } from './client';

const BASE_URL = 'https://api.openweathermap.org';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5-minute cache limit

const openWeatherClient = createHttpClient(BASE_URL);
const weatherCache = new Map<string, { data: WeatherEntity; fetchedAt: number }>();

/**
 * Validates and retrieves the OpenWeather API key. [core-fail-fast]
 */
function getApiKey(): string {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error('OpenWeather API Key is missing. Please set VITE_OPENWEATHER_API_KEY in your .env file.');
  }
  return apiKey;
}

/**
 * Validates geographic coordinate boundaries. [core-fail-fast]
 */
function isValidCoordinate(lat: number, lon: number): boolean {
  return (
    typeof lat === 'number' &&
    typeof lon === 'number' &&
    !isNaN(lat) &&
    !isNaN(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

/**
 * Formats a location result into a clean "City, Country" title. [doc-self-documenting]
 */
export function formatLocationTitle(loc: GeoLocationSearchResult): string {
  const name = loc.state && loc.state !== loc.name ? loc.state : loc.name;
  return `${name}, ${loc.country}`;
}

/**
 * Normalizes text by lowering case, removing diacritical marks, and stripping whitespace. [core-dry]
 */
function normalizeSearchTerm(str: string): string {
  return (str ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '');
}

/**
 * Converts raw OpenWeather API response into normalized domain WeatherEntity. [solid-srp]
 */
function normalizeWeatherData(data: OpenWeatherResponse, overrideCity?: string): WeatherEntity {
  const weatherItem = data.weather[0] || { main: 'Clear', description: 'clear sky', icon: '01d' };
  const cityName = overrideCity?.trim() || data.name;

  return {
    id: `${cityName.toLowerCase()}-${data.sys.country.toLowerCase()}`,
    city: cityName,
    country: data.sys.country,
    lat: data.coord?.lat,
    lon: data.coord?.lon,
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
 * Maps network and status errors into clean, user-friendly error messages. [core-fail-fast]
 */
function parseWeatherError(error: unknown, city = '', country = ''): Error {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('404') || msg.includes('not found')) {
      const locationLabel = country && country.toLowerCase() !== city.toLowerCase()
        ? `"${city}, ${country.toUpperCase()}"`
        : `"${city}"`;
      return new Error(`Location ${locationLabel} not found. Please check location details.`);
    }
    return error;
  }
  return new Error('An unexpected error occurred while fetching weather data.');
}

/**
 * Fetches weather data for a specified city and optional country code.
 */
export async function fetchWeather(
  city: string,
  country = '',
  options: { forceRefresh?: boolean } = {}
): Promise<WeatherEntity> {
  const trimmedCity = (city ?? '').trim();
  const trimmedCountry = (country ?? '').trim();

  if (!trimmedCity) {
    throw new Error('Please enter a City name to search.');
  }

  const hasCountry = trimmedCountry.length > 0 && trimmedCountry.toLowerCase() !== trimmedCity.toLowerCase();
  const queryParam = hasCountry ? `${trimmedCity},${trimmedCountry}` : trimmedCity;
  const cacheKey = queryParam.toLowerCase();

  if (!options.forceRefresh) {
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const apiKey = getApiKey();

  try {
    const response = await openWeatherClient.get<OpenWeatherResponse>('/data/2.5/weather', {
      params: {
        q: queryParam,
        units: 'metric',
        appid: apiKey,
      },
    });

    const normalized = normalizeWeatherData(response.data, trimmedCity);
    weatherCache.set(cacheKey, { data: normalized, fetchedAt: Date.now() });
    return normalized;
  } catch (error) {
    // Fallback: If legacy /weather?q= city query fails, attempt Geocoding API lookup
    try {
      const locations = await fetchLocations(hasCountry ? `${trimmedCity}, ${trimmedCountry}` : trimmedCity);
      if (locations.length > 0) {
        const bestMatch = locations[0];
        return await fetchWeatherByCoords(bestMatch.lat, bestMatch.lon, trimmedCity);
      }
    } catch {
      // Ignore fallback error and throw parseWeatherError below
    }

    throw parseWeatherError(error, trimmedCity, hasCountry ? trimmedCountry : '');
  }
}

/**
 * Fetches weather data using geographic coordinates (lat/lon).
 */
export async function fetchWeatherByCoords(lat: number, lon: number, preferredCity?: string): Promise<WeatherEntity> {
  if (!isValidCoordinate(lat, lon)) {
    throw new Error('Invalid geographic coordinates.');
  }

  const safeLat = Number(lat.toFixed(4));
  const safeLon = Number(lon.toFixed(4));
  const apiKey = getApiKey();

  const cacheKey = `coords-${safeLat},${safeLon}${preferredCity ? `-${preferredCity}` : ''}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const response = await openWeatherClient.get<OpenWeatherResponse>('/data/2.5/weather', {
      params: {
        lat: safeLat,
        lon: safeLon,
        units: 'metric',
        appid: apiKey,
      },
    });

    const normalized = normalizeWeatherData(response.data, preferredCity);
    weatherCache.set(cacheKey, { data: normalized, fetchedAt: Date.now() });
    return normalized;
  } catch (error) {
    throw parseWeatherError(error);
  }
}

/**
 * Fetches locations using OpenWeather Direct Geocoding API with query filtering and deduplication.
 */
export async function fetchLocations(query: string): Promise<GeoLocationSearchResult[]> {
  const trimmed = (query ?? '').trim();
  if (trimmed.length < 2) return [];

  let apiKey: string;
  try {
    apiKey = getApiKey();
  } catch {
    return [];
  }

  try {
    const response = await openWeatherClient.get<GeoLocationSearchResult[]>('/geo/1.0/direct', {
      params: {
        q: trimmed,
        limit: 10,
        appid: apiKey,
      },
    });

    const rawResults = response.data || [];
    const normalizedQuery = normalizeSearchTerm(trimmed);

    // Accent-insensitive and space-insensitive matching
    const matchingResults = rawResults.filter((item) => {
      const normName = normalizeSearchTerm(item.name);
      const normState = normalizeSearchTerm(item.state || '');
      const normCountry = item.country.toLowerCase();

      return (
        normName.includes(normalizedQuery) ||
        normState.includes(normalizedQuery) ||
        normCountry === trimmed.toLowerCase()
      );
    });

    const resultsToUse = matchingResults.length > 0 ? matchingResults : rawResults;

    // Deduplicate entries sharing the same formatted title
    const uniqueResults: GeoLocationSearchResult[] = [];
    const seenKeys = new Set<string>();

    for (const item of resultsToUse) {
      const title = formatLocationTitle(item);
      const uniqueKey = title.toLowerCase();

      if (!seenKeys.has(uniqueKey)) {
        seenKeys.add(uniqueKey);
        uniqueResults.push(item);
      }
    }

    return uniqueResults.slice(0, 5);
  } catch {
    return [];
  }
}
