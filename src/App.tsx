import { useEffect } from 'react';
import { WeatherSearch } from '@/components/weather/WeatherSearch';
import { WeatherCard } from '@/components/weather/WeatherCard';
import { HistoryList } from '@/components/weather/HistoryList';
import { ThemeToggle } from '@/components/weather/ThemeToggle';
import { useWeatherStore } from '@/store/use-weather-store';

export function App() {
  const fetchDefaultLocationWeather = useWeatherStore(
    (state) => state.fetchDefaultLocationWeather
  );

  useEffect(() => {
    fetchDefaultLocationWeather();
  }, [fetchDefaultLocationWeather]);

  return (
    <main className="w-full min-h-screen p-4 flex flex-col items-center justify-start antialiased font-sans">
      <div className="w-full max-w-3xl flex flex-col gap-6">
        {/* Search Bar */}
        <WeatherSearch />

        {/* Weather & History Container */}
        <div className="relative w-full rounded-2xl sm:rounded-4xl bg-white/20 mt-16 sm:mt-24 dark:bg-primary/30 backdrop-blur-xl border border-white/30 dark:border-primary/10 p-5 sm:p-10 shadow-2xl flex flex-col gap-5 sm:gap-6 overflow-visible">
          <WeatherCard />
          <HistoryList />
        </div>
      </div>

      {/* Theme Toggle Button */}
      <div className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50">
        <ThemeToggle />
      </div>
    </main>
  );
}

export default App;
