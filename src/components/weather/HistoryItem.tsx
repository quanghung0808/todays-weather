import { Button } from '@/components/ui/button';
import { Search, Trash2 } from 'lucide-react';
import { format24HourDate } from '@/lib/utils';
import type { HistoryRecord } from '@/types/weather';

export interface HistoryItemProps {
  record: HistoryRecord;
  isLoading?: boolean;
  onSearch: (city: string, country: string) => void;
  onDelete: (id: string) => void;
}

/**
 * HistoryItem - Renders an individual search history record row.
 */
export function HistoryItem({ record, isLoading = false, onSearch, onDelete }: HistoryItemProps) {
  return (
    <div className="flex items-center justify-between gap-2 sm:gap-4 px-2 py-3 sm:p-4 rounded-lg bg-white/40 dark:bg-primary/50 dark:border-none backdrop-blur-xs border border-white/10 hover:shadow-sm transition-all">
      {/* Left Column: City, Country & Mobile Timestamp */}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-xs sm:text-base text-black dark:text-white truncate">
          {record.city}, {record.country}
        </p>
        <p className="sm:hidden text-2xs text-black dark:text-white/50">
          {format24HourDate(record.searchedAt)}
        </p>
      </div>

      {/* Right Column: Desktop Timestamp + Circular Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <span className="hidden sm:inline text-sm text-black dark:text-white">
          {format24HourDate(record.searchedAt)}
        </span>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={isLoading}
          onClick={() => onSearch(record.city, record.country)}
          className="size-8 rounded-full border border-white/20 bg-white hover:bg-white/80 dark:bg-transparent dark:border-2 dark:border-white/40 hover:dark:bg-white/25 text-white/80 hover:text-white cursor-pointer transition-all active:scale-95 flex items-center justify-center shrink-0"
          aria-label={`Search weather for ${record.city}, ${record.country}`}
        >
          <Search className="size-4 text-subtle dark:text-white/40" />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => onDelete(record.id)}
          className="size-8 rounded-full border border-white/20 bg-white hover:bg-white/80 dark:bg-transparent dark:border-2 dark:border-white/40 hover:dark:bg-white/25 text-white/80 hover:text-white cursor-pointer transition-all active:scale-95 flex items-center justify-center shrink-0"
          aria-label={`Delete ${record.city}, ${record.country} from history`}
        >
          <Trash2 className="size-4 text-subtle dark:text-white/40" />
        </Button>
      </div>
    </div>
  );
}
