import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchWeather } from './openweather';

describe('OpenWeather API Client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('throws validation error when city or country is empty', async () => {
    await expect(fetchWeather('', 'SG')).rejects.toThrow('Please enter both City and Country name.');
    await expect(fetchWeather('Singapore', '')).rejects.toThrow('Please enter both City and Country name.');
  });

  it('throws error when VITE_OPENWEATHER_API_KEY is missing or empty', async () => {
    vi.stubEnv('VITE_OPENWEATHER_API_KEY', '');
    await expect(fetchWeather('Singapore', 'SG')).rejects.toThrow(
      'OpenWeather API Key is missing. Please set VITE_OPENWEATHER_API_KEY in your .env file.'
    );
  });

  it('fetches weather data successfully when API key is provided', async () => {
    vi.stubEnv('VITE_OPENWEATHER_API_KEY', 'test_dummy_key');
    const result = await fetchWeather('Singapore', 'SG');
    expect(result).toHaveProperty('city');
    expect(result).toHaveProperty('temp');
    expect(typeof result.temp).toBe('number');
  });
});
