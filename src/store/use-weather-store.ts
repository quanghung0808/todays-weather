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
        const state = get();

        // If currentWeather is already set, do nothing
        if (state.currentWeather) return;

        // If persisted history exists, restore the most recent weather display
        if (state.history.length > 0) {
          set({ currentWeather: state.history[0].weather, error: null });
          return;
        }

        set({ isLoading: true, error: null });

        try {
          const coords = await getCurrentCoordinates(8000);
          await get().searchWeatherByCoords(coords.latitude, coords.longitude);
        } catch {
          set({ isLoading: false });
        }
      },

      deleteHistoryItem: (id: string) => {
        set((state) => {
          const deletedRecord = state.history.find((item) => item.id === id);
          const updatedHistory = state.history.filter((item) => item.id !== id);
          const isDeletingCurrent = Boolean(
            deletedRecord &&
            state.currentWeather &&
            deletedRecord.city.toLowerCase() === state.currentWeather.city.toLowerCase() &&
            deletedRecord.country.toLowerCase() === state.currentWeather.country.toLowerCase()
          );

          return {
            history: updatedHistory,
            currentWeather: isDeletingCurrent
              ? updatedHistory.length > 0
                ? updatedHistory[0].weather
                : null
              : state.currentWeather,
          };
        });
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
