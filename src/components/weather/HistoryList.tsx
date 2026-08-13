import { useWeatherStore } from '@/store/use-weather-store';
import { HistoryItem } from './HistoryItem';

/**
 * HistoryList - Container component rendering search history list.
 */
export function HistoryList() {
  const history = useWeatherStore((state) => state.history);
  const searchWeather = useWeatherStore((state) => state.searchWeather);
  const deleteHistoryItem = useWeatherStore((state) => state.deleteHistoryItem);
  const isLoading = useWeatherStore((state) => state.isLoading);

  return (
    <div className="w-full rounded-3xl bg-white/20 dark:bg-primary/30 dark:border-none backdrop-blur-md border border-white/10 p-4 sm:p-6 space-y-6">
      <h2 className="text-xs sm:text-sm font-semibold text-black dark:text-white tracking-wide">
        Search History
      </h2>

      {history.length === 0 ? (
        <div className="py-6 text-center text-xs text-white/60">
          No search history available
        </div>
      ) : (
        <div className="space-y-4.5 max-h-95 overflow-y-auto pr-2 custom-scrollbar">
          {history.map((record) => (
            <HistoryItem
              key={record.id}
              record={record}
              isLoading={isLoading}
              onSearch={searchWeather}
              onDelete={deleteHistoryItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}

