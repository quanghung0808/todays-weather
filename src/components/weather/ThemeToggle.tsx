import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/theme';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon-lg"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      className="relative rounded-full border-border/80 dark:border-border/60 bg-white/90 dark:bg-background/50 backdrop-blur-md shadow-sm transition-all duration-300 hover:bg-accent hover:text-accent-foreground cursor-pointer"
      aria-label="Toggle theme"
    >
      <Sun className="size-4 rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0 text-amber-500" />
      <Moon className="absolute size-4 rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100 text-cyan-400" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}


