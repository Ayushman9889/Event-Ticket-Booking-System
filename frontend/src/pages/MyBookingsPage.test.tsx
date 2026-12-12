import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { inDays, makeBooking, makeEvent, renderWithProviders } from '../test/utils';
import { MyBookingsPage } from './MyBookingsPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, myBookings: vi.fn(), cancelBooking: vi.fn(), me: vi.fn() } };
});

const upcoming = makeBooking({ id: 'b-up', event: makeEvent({ name: 'Upcoming Gig' }) });
const cancelled = makeBooking({ id: 'b-cx', status: 'cancelled', event: makeEvent({ name: 'Cancelled Gig' }) });
const past = makeBooking({ id: 'b-past', event: makeEvent({ name: 'Past Gig', startsAt: inDays(-3) }) });

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.mocked(api.myBookings).mockResolvedValue([upcoming, cancelled, past]);
    vi.mocked(api.cancelBooking).mockResolvedValue({ ...upcoming, status: 'cancelled' });
  });

  it('lists the user bookings', async () => {
    renderWithProviders(<MyBookingsPage />);
    expect(await screen.findByText('Upcoming Gig')).toBeInTheDocument();
    expect(screen.getByText('Cancelled Gig')).toBeInTheDocument();
    expect(screen.getByText('Past Gig')).toBeInTheDocument();
  });

  it('shows a Cancel button only on bookings that can still be cancelled', async () => {
    renderWithProviders(<MyBookingsPage />);
    await screen.findByText('Upcoming Gig');
    expect(screen.getAllByRole('button', { name: /cancel booking/i })).toHaveLength(1);
    expect(within(screen.getByTestId('booking-b-up')).getByRole('button', { name: /cancel booking/i })).toBeVisible();
  });

  it('cancels a booking after confirmation', async () => {
    renderWithProviders(<MyBookingsPage />);
    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));
    await userEvent.click(screen.getByRole('button', { name: /yes, cancel/i }));

    await waitFor(() => expect(api.cancelBooking).toHaveBeenCalledWith('b-up'));
  });

  it('shows an empty state when there are no bookings', async () => {
    vi.mocked(api.myBookings).mockResolvedValue([]);
    renderWithProviders(<MyBookingsPage />);
    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
  });
});
