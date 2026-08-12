import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fetchWeather } from './openweather';

describe('OpenWeather API Client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('throws validation error when city is empty', async () => {
    await expect(fetchWeather('', 'SG')).rejects.toThrow('Please enter a City name to search.');
  });
});
