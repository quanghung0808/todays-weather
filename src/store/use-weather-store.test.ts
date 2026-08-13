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

  it('updates currentWeather and history on manual user search', async () => {
    vi.spyOn(openweatherApi, 'fetchWeather').mockResolvedValueOnce(mockEntity);

    await useWeatherStore.getState().searchWeather('Singapore', 'SG');

    const state = useWeatherStore.getState();
    expect(state.currentWeather).toEqual(mockEntity);
    expect(state.history).toHaveLength(1);
    expect(state.history[0].city).toBe('Singapore');
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('fetches weather by coordinates without pushing to search history', async () => {
    vi.spyOn(openweatherApi, 'fetchWeatherByCoords').mockResolvedValueOnce(mockEntity);

    await useWeatherStore.getState().searchWeatherByCoords(1.2897, 103.8501);

    const state = useWeatherStore.getState();
    expect(state.currentWeather).toEqual(mockEntity);
    expect(state.history).toEqual([]); // History remains clean
  });

  it('completes default location fetch cleanly when geolocation is unavailable', async () => {
    await useWeatherStore.getState().fetchDefaultLocationWeather();

    expect(useWeatherStore.getState().isLoading).toBe(false);
    expect(useWeatherStore.getState().history).toEqual([]); // History remains clean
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

  it('does not clear current weather when deleting a different city with the same prefix', () => {
    useWeatherStore.setState({
      currentWeather: {
        ...mockEntity,
        id: 'san-jose-us',
        city: 'San Jose',
        country: 'US',
      },
      history: [
        {
          id: 'san-jose-us-100',
          city: 'San Jose',
          country: 'US',
          searchedAt: 100,
          weather: {
            ...mockEntity,
            id: 'san-jose-us',
            city: 'San Jose',
            country: 'US',
          },
        },
        {
          id: 'san-diego-us-200',
          city: 'San Diego',
          country: 'US',
          searchedAt: 200,
          weather: {
            ...mockEntity,
            id: 'san-diego-us',
            city: 'San Diego',
            country: 'US',
          },
        },
      ],
    });

    useWeatherStore.getState().deleteHistoryItem('san-diego-us-200');

    expect(useWeatherStore.getState().currentWeather).toMatchObject({
      city: 'San Jose',
      country: 'US',
    });
  });

  it('clears error state', () => {
    useWeatherStore.setState({ error: 'Test error' });
    useWeatherStore.getState().clearError();
    expect(useWeatherStore.getState().error).toBeNull();
  });
});
