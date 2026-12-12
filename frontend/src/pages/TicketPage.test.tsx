import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { makeBooking, makeEvent, renderWithProviders } from '../test/utils';
import { TicketPage } from './TicketPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, getBooking: vi.fn(), me: vi.fn() } };
});

const renderTicket = () =>
  renderWithProviders(
    <Routes>
      <Route path="/bookings/:id/ticket" element={<TicketPage />} />
    </Routes>,
    { route: '/bookings/bk-42/ticket' },
  );

describe('TicketPage', () => {
  it('shows a scannable e-ticket for a confirmed booking', async () => {
    vi.mocked(api.getBooking).mockResolvedValue(
      makeBooking({ id: 'bk-42', tickets: 3, event: makeEvent({ name: 'Jazz Night', code: 'JAZZ-1', venue: 'Blue Note' }) }),
    );
    renderTicket();

    expect(await screen.findByRole('heading', { name: 'Jazz Night' })).toBeInTheDocument();
    expect(api.getBooking).toHaveBeenCalledWith('bk-42');
    expect(screen.getByText('Blue Note')).toBeInTheDocument();
    expect(screen.getByText('JAZZ-1')).toBeInTheDocument();
    expect(screen.getByLabelText(/ticket qr code/i)).toBeInTheDocument();
    expect(screen.getByText(/admits 3/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print ticket/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add to calendar/i })).toBeInTheDocument();
  });

  it('marks a cancelled booking as void', async () => {
    vi.mocked(api.getBooking).mockResolvedValue(makeBooking({ status: 'cancelled' }));
    renderTicket();
    expect(await screen.findByText(/this ticket has been cancelled/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/ticket qr code/i)).not.toBeInTheDocument();
  });
});
