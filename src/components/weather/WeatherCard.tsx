import { useWeatherStore } from '@/store/use-weather-store';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { WeatherDisplay } from './WeatherDisplay';

/**
 * WeatherCard - Container component connecting store state to WeatherDisplay.
 */
export function WeatherCard() {
  const currentWeather = useWeatherStore((state) => state.currentWeather);
  const isLoading = useWeatherStore((state) => state.isLoading);
  const error = useWeatherStore((state) => state.error);

  if (isLoading) {
    return (
      <div className="w-full p-6 space-y-4" data-testid="weather-card-loading">
        <Skeleton className="h-4 w-32 rounded-lg" />
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-16 w-28 rounded-2xl" />
            <Skeleton className="h-4 w-36 rounded-lg" />
          </div>
          <Skeleton className="size-24 rounded-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="rounded-2xl backdrop-blur-md bg-destructive/10 border-destructive/30 my-2">
        <AlertCircle className="size-5" />
        <AlertDescription className="font-medium text-sm">{error}</AlertDescription>
      </Alert>
    );
  }

  if (!currentWeather) {
    return null;
  }

  return <WeatherDisplay weather={currentWeather} />;
}

