import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ThemeProvider } from '@/theme/theme-provider';
import App from './App';

describe('App Integration', () => {
  it('renders autocomplete search box, history list container, and floating theme toggle button', () => {
    render(
      <ThemeProvider>
        <App />
      </ThemeProvider>
    );

    expect(screen.getByPlaceholderText(/Search country/i)).toBeInTheDocument();
    expect(screen.getByText('Search History')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /switch to/i })).toBeInTheDocument();
  });
});
