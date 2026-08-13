import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WeatherSearch } from './WeatherSearch';
import { useWeatherStore } from '@/store/use-weather-store';
import * as openweatherApi from '@/api/openweather';

vi.mock('@/api/openweather', async () => {
  const actual = await vi.importActual('@/api/openweather');
  return {
    ...actual,
    fetchLocations: vi.fn(),
  };
});

describe('WeatherSearch', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useWeatherStore.setState({
      currentWeather: null,
      history: [],
      isLoading: false,
      error: null,
    });
  });

  it('renders input field with label and placeholder', () => {
    render(<WeatherSearch />);
    expect(screen.getByLabelText(/Country/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search country/i)).toBeInTheDocument();
  });

  it('submits form with typed city and country query', async () => {
    const searchSpy = vi.fn();
    useWeatherStore.setState({ searchWeather: searchSpy });

    render(<WeatherSearch />);
    const input = screen.getByPlaceholderText(/Search country/i);
    fireEvent.change(input, { target: { value: 'Singapore, SG' } });

    const submitBtn = screen.getByRole('button', { name: /Search weather/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(searchSpy).toHaveBeenCalledWith('Singapore', 'SG');
    });
  });

  it('clears input when clear button is clicked', () => {
    render(<WeatherSearch />);
    const input = screen.getByPlaceholderText(/Search country/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Johor' } });
    expect(input.value).toBe('Johor');

    const clearBtn = screen.getByRole('button', { name: /Clear search input/i });
    fireEvent.click(clearBtn);
    expect(input.value).toBe('');
  });

  it('fetches and displays autocomplete suggestions after debounced query', async () => {
    const mockSuggestions = [
      { name: 'Johor Bahru', country: 'MY', lat: 1.4927, lon: 103.7414, state: 'Johor' },
    ];
    vi.mocked(openweatherApi.fetchLocations).mockResolvedValueOnce(mockSuggestions);

    render(<WeatherSearch />);
    const input = screen.getByPlaceholderText(/Search country/i);
    fireEvent.change(input, { target: { value: 'Johor' } });

    await waitFor(
      () => {
        expect(screen.getByText(/Johor, MY/i)).toBeInTheDocument();
      },
      { timeout: 1000 }
    );
  });
});
