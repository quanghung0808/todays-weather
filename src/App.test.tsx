import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Get Started heading', () => {
  render(<App />);
  expect(screen.getByText(/get started/i)).toBeInTheDocument();
});
