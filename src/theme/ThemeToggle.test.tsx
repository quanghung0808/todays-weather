import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from './theme-provider';
import { ThemeToggle } from '@/components/weather/ThemeToggle';
import { beforeEach, describe, expect, it } from 'vitest';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('toggles theme between light and dark when clicked', () => {
    render(
      <ThemeProvider defaultTheme="light">
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme/i });
    expect(button).toBeInTheDocument();
    expect(document.documentElement.classList.contains('light')).toBe(true);

    // Click to switch to dark mode
    fireEvent.click(button);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('todays-weather-theme')).toBe('dark');

    // Click again to switch back to light mode
    fireEvent.click(button);
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(localStorage.getItem('todays-weather-theme')).toBe('light');
  });
});

