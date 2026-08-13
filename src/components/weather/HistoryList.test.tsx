import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HistoryList } from './HistoryList';
import { useWeatherStore } from '@/store/use-weather-store';
import type { HistoryRecord, WeatherEntity } from '@/types/weather';

const mockEntity: WeatherEntity = {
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

const mockHistory: HistoryRecord[] = [
  {
    id: 'johor-my-1',
    city: 'Johor',
    country: 'MY',
    searchedAt: 1662000000000,
    weather: mockEntity,
  },
];

describe('HistoryList', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useWeatherStore.setState({
      currentWeather: null,
      history: [],
      isLoading: false,
      error: null,
    });
  });

  it('renders empty history state message when history is empty', () => {
    render(<HistoryList />);
    expect(screen.getByText(/No search history available/i)).toBeInTheDocument();
  });

  it('renders history items when history exists', () => {
    useWeatherStore.setState({ history: mockHistory });

    render(<HistoryList />);
    expect(screen.getByText('Search History')).toBeInTheDocument();
    expect(screen.getByText(/Johor, MY/i)).toBeInTheDocument();
  });

  it('triggers searchWeather on re-query button click', () => {
    const searchSpy = vi.fn();
    useWeatherStore.setState({ history: mockHistory, searchWeather: searchSpy });

    render(<HistoryList />);
    const reQueryBtn = screen.getByRole('button', { name: /Search weather for Johor, MY/i });
    fireEvent.click(reQueryBtn);

    expect(searchSpy).toHaveBeenCalledWith('Johor', 'MY');
  });

  it('triggers deleteHistoryItem on delete button click', () => {
    const deleteSpy = vi.fn();
    useWeatherStore.setState({ history: mockHistory, deleteHistoryItem: deleteSpy });

    render(<HistoryList />);
    const deleteBtn = screen.getByRole('button', { name: /Delete Johor, MY from history/i });
    fireEvent.click(deleteBtn);

    expect(deleteSpy).toHaveBeenCalledWith('johor-my-1');
  });
});
