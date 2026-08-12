import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { WeatherEntity, HistoryRecord } from '@/types/weather';
import { fetchWeather } from '@/api/openweather';

export interface WeatherState {
  // State properties
  currentWeather: WeatherEntity | null;
  history: HistoryRecord[];
  isLoading: boolean;
  error: string | null;

  // Actions
  searchWeather: (city: string, country: string) => Promise<void>;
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
            // Remove existing record for the same city & country to avoid duplicates in list
            const filteredHistory = state.history.filter(
              (item) =>
                !(
                  item.city.toLowerCase() === weather.city.toLowerCase() &&
                  item.country.toLowerCase() === weather.country.toLowerCase()
                )
            );

            // Prepend new record & enforce MAX_HISTORY_ITEMS limit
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
      // Only persist search history array to localStorage
      partialize: (state) => ({ history: state.history }),
    }
  )
);
