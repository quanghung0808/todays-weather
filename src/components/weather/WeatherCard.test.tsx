import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WeatherCard } from './WeatherCard';
import { useWeatherStore } from '@/store/use-weather-store';
import type { WeatherEntity } from '@/types/weather';

const mockWeather: WeatherEntity = {
  id: 'johor-my',
  city: 'Johor',
  country: 'MY',
  temp: 26,
  tempMin: 26,
  tempMax: 29,
  humidity: 58,
  mainCondition: 'Clouds',
  description: 'overcast clouds',
  icon: '04d',
  timestamp: 1662000000000,
};

describe('WeatherCard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useWeatherStore.setState({
      currentWeather: null,
      history: [],
      isLoading: false,
      error: null,
    });
  });

  it('renders nothing when currentWeather is null and not loading', () => {
    const { container } = render(<WeatherCard />);
    expect(container.firstChild).toBeNull();
  });

  it('renders weather details when currentWeather exists', () => {
    useWeatherStore.setState({ currentWeather: mockWeather });

    render(<WeatherCard />);
    expect(screen.getByText("Today's Weather")).toBeInTheDocument();
    expect(screen.getByText('26°')).toBeInTheDocument();
    expect(screen.getByText(/Johor, MY/i)).toBeInTheDocument();
    expect(screen.getByText(/Humidity: 58%/i)).toBeInTheDocument();
    expect(screen.getByText('Clouds')).toBeInTheDocument();
  });

  it('renders error alert when error exists', () => {
    useWeatherStore.setState({ error: 'Location not found.' });

    render(<WeatherCard />);
    expect(screen.getByText('Location not found.')).toBeInTheDocument();
  });
});
