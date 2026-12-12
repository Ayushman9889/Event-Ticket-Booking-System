import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import { ThemeProvider } from '../theme/ThemeContext';
import type { Booking, TicketEvent } from '../types';

/** Renders UI inside the same providers the real app uses. */
export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>
          <AuthProvider>{ui}</AuthProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </ThemeProvider>,
  );
}

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

export const makeEvent = (overrides: Partial<TicketEvent> = {}): TicketEvent => ({
  id: 'evt-1',
  code: 'ROCK-1',
  name: 'Rock Night',
  description: 'Loud guitars',
  venue: 'Arena One',
  category: 'concert',
  startsAt: inDays(5),
  price: 500,
  seatsAvailable: 20,
  imageUrl: null,
  ...overrides,
});

export const makeBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'bk-1',
  tickets: 2,
  totalPrice: 1000,
  status: 'confirmed',
  bookedAt: new Date().toISOString(),
  cancelledAt: null,
  event: makeEvent(),
  ...overrides,
});

export { inDays };
