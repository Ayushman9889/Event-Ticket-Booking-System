import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { renderWithProviders } from '../test/utils';
import { AdminPage } from './AdminPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, me: vi.fn(), listEvents: vi.fn(), adminStats: vi.fn() } };
});

describe('AdminPage analytics', () => {
  it('shows revenue, tickets sold and top events with occupancy', async () => {
    vi.mocked(api.listEvents).mockResolvedValue([]);
    vi.mocked(api.adminStats).mockResolvedValue({
      totalEvents: 4,
      upcomingEvents: 3,
      confirmedBookings: 12,
      cancelledBookings: 2,
      ticketsSold: 31,
      revenue: 45250,
      topEvents: [{ id: 'e1', name: 'Neon Nights', ticketsSold: 20, revenue: 40000, seatsAvailable: 80, occupancy: 0.2 }],
    });

    renderWithProviders(<AdminPage />);

    const stats = await screen.findByRole('region', { name: /sales overview/i });
    expect(within(stats).getByText(/45,250/)).toBeInTheDocument();
    expect(within(stats).getByText('31')).toBeInTheDocument();
    const top = screen.getByRole('region', { name: /top events/i });
    expect(within(top).getByText('Neon Nights')).toBeInTheDocument();
    expect(within(top).getByText('20%')).toBeInTheDocument();
  });
});
