import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useWeatherStore } from './use-weather-store';
import * as openweatherApi from '@/api/openweather';
import type { WeatherEntity } from '@/types/weather';

const mockEntity: WeatherEntity = {
  id: 'singapore-sg',
  city: 'Singapore',
  country: 'SG',
  temp: 28,
  tempMin: 24,
  tempMax: 32,
  humidity: 70,
  mainCondition: 'Clouds',
  description: 'overcast clouds',
  icon: '04d',
  timestamp: 1700000000000,
};

describe('useWeatherStore', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    useWeatherStore.setState({
      currentWeather: null,
      history: [],
      isLoading: false,
      error: null,
    });
  });

  it('initializes with empty state', () => {
    const state = useWeatherStore.getState();
    expect(state.currentWeather).toBeNull();
    expect(state.history).toEqual([]);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('updates currentWeather and history on successful search', async () => {
    vi.spyOn(openweatherApi, 'fetchWeather').mockResolvedValueOnce(mockEntity);

    await useWeatherStore.getState().searchWeather('Singapore', 'SG');

    const state = useWeatherStore.getState();
    expect(state.currentWeather).toEqual(mockEntity);
    expect(state.history).toHaveLength(1);
    expect(state.history[0].city).toBe('Singapore');
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('handles error when fetchWeather fails', async () => {
    vi.spyOn(openweatherApi, 'fetchWeather').mockRejectedValueOnce(
      new Error('Location "Unknown, XX" not found.')
    );

    await useWeatherStore.getState().searchWeather('Unknown', 'XX');

    const state = useWeatherStore.getState();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Location "Unknown, XX" not found.');
  });

  it('deletes history item by id', async () => {
    vi.spyOn(openweatherApi, 'fetchWeather').mockResolvedValueOnce(mockEntity);
    await useWeatherStore.getState().searchWeather('Singapore', 'SG');

    const historyId = useWeatherStore.getState().history[0].id;
    useWeatherStore.getState().deleteHistoryItem(historyId);

    expect(useWeatherStore.getState().history).toEqual([]);
  });

  it('clears error state', () => {
    useWeatherStore.setState({ error: 'Test error' });
    useWeatherStore.getState().clearError();
    expect(useWeatherStore.getState().error).toBeNull();
  });
});
