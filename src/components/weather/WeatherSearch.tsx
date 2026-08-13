import { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Search, Loader2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useWeatherStore } from '@/store/use-weather-store';
import { fetchLocations } from '@/api/openweather';
import type { GeoLocationSearchResult } from '@/types/weather';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import useDebounce from '@/hooks/useDebounce';
import { SearchDropdown } from './SearchDropdown';

const searchSchema = z.object({
  query: z.string().trim().min(1, 'Please enter a city or country name.'),
});

type SearchFormValues = z.infer<typeof searchSchema>;

/**
 * WeatherSearch - Search input bar with autocomplete dropdown powered by React Hook Form & Zod.
 */
export function WeatherSearch() {
  const [suggestions, setSuggestions] = useState<GeoLocationSearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const { register, handleSubmit, setValue, watch } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { query: '' },
  });

  const query = watch('query') || '';
  const debouncedQuery = useDebounce(query, 250);

  const searchWeather = useWeatherStore((state) => state.searchWeather);
  const searchWeatherByCoords = useWeatherStore((state) => state.searchWeatherByCoords);
  const isLoading = useWeatherStore((state) => state.isLoading);

  const containerRef = useRef<HTMLDivElement>(null);
  const justSelectedRef = useRef(false);

  // Autocomplete search triggered when debouncedQuery updates
  useEffect(() => {
    if (justSelectedRef.current) {
      justSelectedRef.current = false;
      return;
    }

    let isCancelled = false;
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setIsSearching(false);
      return;
    }

    async function fetchAutocompleteResults() {
      setIsSearching(true);
      try {
        const results = await fetchLocations(trimmed);
        if (isCancelled) return;
        setSuggestions(results);
        setIsOpen(results.length > 0);
        setSelectedIndex(-1);
      } finally {
        if (!isCancelled) {
          setIsSearching(false);
        }
      }
    }

    fetchAutocompleteResults();

    return () => {
      isCancelled = true;
    };
  }, [debouncedQuery]);

  // Click outside listener to dismiss dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLocation = (loc: GeoLocationSearchResult) => {
    justSelectedRef.current = true;
    setValue('query', `${loc.name}, ${loc.country}`);
    setIsOpen(false);
    setSuggestions([]);
    setSelectedIndex(-1);
    searchWeatherByCoords(loc.lat, loc.lon, loc.name, true);
  };

  const handleClearInput = () => {
    setValue('query', '');
    setSuggestions([]);
    setIsOpen(false);
    setIsSearching(false);
    setSelectedIndex(-1);
  };

  /**
   * Direct Form Submission via React Hook Form:
   * 1. If user highlighted a specific item using Arrow keys -> select that item.
   * 2. Otherwise -> search the exact text typed by the user.
   */
  const onSubmit = (data: SearchFormValues) => {
    if (selectedIndex >= 0 && suggestions[selectedIndex]) {
      handleSelectLocation(suggestions[selectedIndex]);
      return;
    }

    const trimmed = data.query.trim();
    if (!trimmed) return;

    setIsOpen(false);
    setSuggestions([]);

    const parts = trimmed.split(',');
    const city = parts[0]?.trim() || '';
    const country = parts.length > 1 ? parts[1]?.trim() || '' : '';
    searchWeather(city, country);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit(onSubmit)} className="flex items-center w-full gap-3">
        {/* Translucent Input Bar */}
        <div
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls="autocomplete-dropdown"
          className="relative flex items-center flex-1 h-15 rounded-md sm:rounded-2xl bg-white/20 dark:bg-black/30 backdrop-blur-xl px-4 sm:px-5 shadow-sm transition-colors"
        >
          <label htmlFor="search-input" className="absolute top-1.5 left-4 sm:left-5 text-2xs font-normal dark:text-white/40 text-black/40 tracking-wide pointer-events-none z-10">
            Country
          </label>
          <Input
            id="search-input"
            type="text"
            placeholder="Search country..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            {...register('query')}
            onFocus={() => suggestions.length > 0 && setIsOpen(true)}
            onKeyDown={handleKeyDown}
            aria-autocomplete="list"
            aria-controls="autocomplete-dropdown"
            className="w-full bg-transparent dark:bg-transparent border-none border-0 rounded-none p-0 text-sm sm:text-base font-semibold dark:text-white dark:placeholder:text-white/70 text-black focus:outline-none focus:ring-0 focus-visible:ring-0 placeholder:dark:text-white/40 placeholder:font-normal shadow-none h-full"
          />

          {/* Right Action Icons inside input (Clear button / Loading spinner) */}
          <div className="flex items-center shrink-0 ml-2">
            {query.length > 0 && !isSearching && !isLoading && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleClearInput}
                aria-label="Clear search input"
                className="size-6 text-white/70 dark:text-black/70 hover:dark:text-black hover:text-white transition-colors cursor-pointer rounded-full p-0 flex items-center justify-center"
              >
                <X className="size-4" />
              </Button>
            )}

            {(isSearching || isLoading) && (
              <Loader2 className="size-4 animate-spin text-white ml-1" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Square Purple Search Button */}
        <Button
          type="submit"
          disabled={isLoading || !query.trim()}
          size="icon-lg"
          className="size-14 shrink-0 rounded-md h-15 w-15 sm:rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all shadow-md cursor-pointer flex items-center justify-center"
          aria-label="Search weather"
        >
          <Search className="size-6 text-white" />
        </Button>
      </form>

      {/* Autocomplete Suggestion Dropdown */}
      <SearchDropdown
        isOpen={isOpen}
        suggestions={suggestions}
        selectedIndex={selectedIndex}
        onSelectLocation={handleSelectLocation}
        onHoverLocation={setSelectedIndex}
      />
    </div>
  );
}

