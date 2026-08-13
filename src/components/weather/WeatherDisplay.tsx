import { ReactNode } from 'react';
import type { WeatherEntity } from '@/types/weather';
import sunImg from '@/assets/sun.png';
import cloudImg from '@/assets/cloud.png';
import { format24HourDate } from '@/lib/utils';

/**
 * Returns weather graphic asset matching condition.
 */
export function getWeatherIllustration(mainCondition: string): string {
  const condition = (mainCondition ?? '').toLowerCase();
  if (condition.includes('clear') || condition.includes('sun')) {
    return sunImg;
  }
  return cloudImg;
}

export interface WeatherDisplayProps {
  weather: WeatherEntity;
  illustration?: ReactNode;
}

/**
 * WeatherDisplay - Presentation component for weather details.
 */
export function WeatherDisplay({ weather, illustration }: WeatherDisplayProps) {
  const weatherImage = getWeatherIllustration(weather.mainCondition);

  return (
    <div className="relative w-full">
      {/* Floating 3D Sun & Cloud Weather Graphic Slot */}
      {illustration || (
        <div className="absolute -top-20 sm:-top-34 -right-2 sm:right-2 z-10 pointer-events-none w-1/3 sm:w-full min-w-39.25 max-w-75 aspect-square">
          <img
            src={weatherImage}
            alt={weather.description}
            className="w-full h-full object-contain drop-shadow-2xl filter"
          />
        </div>
      )}

      <div className="flex justify-between items-end w-full px-1 sm:px-2.5">
        {/* Left Metric Column */}
        <div className="flex flex-col gap-1 min-w-0">
          <p className="text-xs sm:text-base font-normal text-foreground tracking-tight">
            Today's Weather
          </p>

          <span className="text-6xl sm:text-8xl font-bold tracking-tight text-primary dark:text-white">
            {weather.temp}°
          </span>

          <p className="text-xs sm:text-base font-normal text-foreground dark:text-white">
            H: {weather.tempMax}° L: {weather.tempMin}°
          </p>

          <p className="text-xs sm:text-base font-bold text-subtle dark:text-white">
            {weather.city}, {weather.country}
          </p>
        </div>

        {/* Right Info Section */}
        <div className="flex flex-col sm:flex-1 sm:justify-between sm:ml-10 items-end text-right text-subtle dark:text-white gap-1 text-xs sm:text-base font-normal sm:flex-row sm:items-center sm:gap-4 lg:gap-8 sm:pb-0.5 shrink-0">
          <span className="order-3 sm:order-1 whitespace-nowrap">{format24HourDate(weather.timestamp)}</span>
          <span className="order-2 sm:order-2 whitespace-nowrap">Humidity: {weather.humidity}%</span>
          <span className="capitalize order-1 sm:order-3 whitespace-nowrap">{weather.mainCondition}</span>
        </div>
      </div>
    </div>
  );
}
