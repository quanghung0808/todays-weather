import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { WeatherEntity, HistoryRecord } from '@/types/weather';
import { fetchWeather, fetchWeatherByCoords } from '@/api/openweather';
import { getCurrentCoordinates } from '@/lib/location';

export interface WeatherState {
  // State properties
  currentWeather: WeatherEntity | null;
  history: HistoryRecord[];
  isLoading: boolean;
  error: string | null;

  // Actions
  searchWeather: (city: string, country: string) => Promise<void>;
  searchWeatherByCoords: (lat: number, lon: number, preferredCity?: string, saveToHistory?: boolean) => Promise<void>;
  fetchDefaultLocationWeather: () => Promise<void>;
  deleteHistoryItem: (id: string) => void;
  clearError: () => void;
}

const MAX_HISTORY_ITEMS = 20;

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set, get) => ({
      currentWeather: null,
      history: [],
      isLoading: false,
      error: null,

      // Manual search triggered by user (saves to history)
      searchWeather: async (city: string, country: string) => {
        set({ isLoading: true, error: null });

        try {
          const weather = await fetchWeather(city, country);

          const newHistoryRecord: HistoryRecord = {
            id: `${weather.city.toLowerCase()}-${weather.country.toLowerCase()}-${Date.now()}`,
            city: weather.city,
            country: weather.country,
            searchedAt: Date.now(),
            weather,
          };

          set((state) => {
            const filteredHistory = state.history.filter(
              (item) =>
                !(
                  item.city.toLowerCase() === weather.city.toLowerCase() &&
                  item.country.toLowerCase() === weather.country.toLowerCase()
                )
            );

            const updatedHistory = [newHistoryRecord, ...filteredHistory].slice(0, MAX_HISTORY_ITEMS);

            return {
              currentWeather: weather,
              history: updatedHistory,
              isLoading: false,
              error: null,
            };
          });
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to fetch weather data.';
          set({
            isLoading: false,
            error: errorMessage,
          });
        }
      },

      // Geolocation/Coordinates weather fetch with optional preferred city name & history save flag
      searchWeatherByCoords: async (lat: number, lon: number, preferredCity?: string, saveToHistory = false) => {
        set({ isLoading: true, error: null });

        try {
          const weather = await fetchWeatherByCoords(lat, lon, preferredCity);

          set((state) => {
            let updatedHistory = state.history;

            if (saveToHistory) {
              const newHistoryRecord: HistoryRecord = {
                id: `${weather.city.toLowerCase()}-${weather.country.toLowerCase()}-${Date.now()}`,
                city: weather.city,
                country: weather.country,
                searchedAt: Date.now(),
                weather,
              };

              const filteredHistory = state.history.filter(
                (item) =>
                  !(
                    item.city.toLowerCase() === weather.city.toLowerCase() &&
                    item.country.toLowerCase() === weather.country.toLowerCase()
                  )
              );

              updatedHistory = [newHistoryRecord, ...filteredHistory].slice(0, MAX_HISTORY_ITEMS);
            }

            return {
              currentWeather: weather,
              history: updatedHistory,
              isLoading: false,
              error: null,
            };
          });
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to fetch weather for geographic location.';
          set({
            isLoading: false,
            error: errorMessage,
          });
        }
      },

      fetchDefaultLocationWeather: async () => {
        set({ isLoading: true, error: null });

        try {
          const coords = await getCurrentCoordinates(8000);
          await get().searchWeatherByCoords(coords.latitude, coords.longitude);
        } catch {
          const state = get();
          if (state.history.length > 0) {
            set({ currentWeather: state.history[0].weather, isLoading: false, error: null });
          } else {
            await get().searchWeather('Singapore', 'SG');
          }
        }
      },

      deleteHistoryItem: (id: string) => {
        set((state) => ({
          history: state.history.filter((item) => item.id !== id),
        }));
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'todays-weather-history',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ history: state.history }),
    }
  )
);
