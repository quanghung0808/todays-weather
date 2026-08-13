import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/theme';
import { Button } from '@/components/ui/button';

/**
 * ThemeToggle - Isolated button component for toggling between light and dark themes.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="size-12 rounded-full bg-white/40 dark:bg-white/20 backdrop-blur-xl border border-white/30 dark:border-white/10 shadow-xl hover:bg-white/60 dark:hover:bg-white/30 text-foreground cursor-pointer transition-all active:scale-95 flex items-center justify-center"
      aria-label={`Toggle theme (Switch to ${isDark ? 'light' : 'dark'} mode)`}
    >
      {isDark ? <Sun className="size-5 text-amber-400" /> : <Moon className="size-5 text-indigo-400" />}
    </Button>
  );
}
