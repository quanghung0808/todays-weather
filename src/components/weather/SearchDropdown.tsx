import type { GeoLocationSearchResult } from '@/types/weather';
import { formatLocationTitle } from '@/api/openweather';
import { getCountryFlagEmoji } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface SearchDropdownProps {
  isOpen: boolean;
  suggestions: GeoLocationSearchResult[];
  selectedIndex: number;
  onSelectLocation: (loc: GeoLocationSearchResult) => void;
  onHoverLocation: (index: number) => void;
}

/**
 * SearchDropdown - Renders debounced geocoding autocomplete suggestion list.
 */
export function SearchDropdown({
  isOpen,
  suggestions,
  selectedIndex,
  onSelectLocation,
  onHoverLocation,
}: SearchDropdownProps) {
  if (!isOpen || suggestions.length === 0) {
    return null;
  }

  return (
    <div
      id="autocomplete-dropdown"
      role="listbox"
      className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl bg-dropdown-light dark:bg-dropdown-dark text-white p-2 shadow-2xl border border-white/10 max-h-80 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150 custom-scrollbar"
    >
      {suggestions.map((loc, idx) => {
        const isSelected = idx === selectedIndex;
        const flag = getCountryFlagEmoji(loc.country);
        const displayTitle = formatLocationTitle(loc);

        return (
          <Button
            key={`${loc.lat}-${loc.lon}-${idx}`}
            type="button"
            variant="ghost"
            role="option"
            aria-selected={isSelected}
            onClick={() => onSelectLocation(loc)}
            onMouseEnter={() => onHoverLocation(idx)}
            className={`w-full text-left flex items-center justify-start h-auto gap-3 p-3 rounded-xl transition-all cursor-pointer whitespace-normal ${
              isSelected ? 'bg-primary/30 ring-1 ring-primary/50 text-white' : 'hover:bg-white/10 text-white'
            }`}
          >
            {/* Country Flag */}
            <span className="text-2xl leading-none shrink-0" role="img" aria-label={loc.country}>
              {flag}
            </span>

            {/* City, Country & Coordinates Text */}
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-sm font-semibold text-white/95 truncate">
                {displayTitle}
              </p>
              <p className="text-xs font-normal text-white/50 tracking-wider">
                {loc.lat.toFixed(2)}, {loc.lon.toFixed(2)}
              </p>
            </div>
          </Button>
        );
      })}
    </div>
  );
}
