import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from '../lib/api';
import { makeBooking, makeEvent, renderWithProviders } from '../test/utils';
import { BookingDialog } from './BookingDialog';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, bookEvent: vi.fn(), me: vi.fn() } };
});

describe('BookingDialog', () => {
  beforeEach(() => vi.mocked(api.bookEvent).mockReset());

  const open = (seatsAvailable = 5, onClose = vi.fn()) => {
    renderWithProviders(<BookingDialog event={makeEvent({ price: 300, seatsAvailable })} onClose={onClose} />);
    return { onClose };
  };

  it('starts at one ticket and shows the total', () => {
    open();
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(1);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('300');
  });

  it('updates the total as tickets change', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: /increase tickets/i }));
    await userEvent.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(3);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('900');
  });

  it('cannot go below 1 or above the seats available', async () => {
    open(2);
    expect(screen.getByRole('button', { name: /decrease tickets/i })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByRole('button', { name: /increase tickets/i })).toBeDisabled();
  });

  it('books the chosen number of tickets and closes', async () => {
    vi.mocked(api.bookEvent).mockResolvedValue(makeBooking());
    const { onClose } = open();

    await userEvent.click(screen.getByRole('button', { name: /increase tickets/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(api.bookEvent).toHaveBeenCalledWith('evt-1', 2);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('shows the server error when booking fails', async () => {
    // A plain stub instead of vi.fn(): with Vitest 5, a vi.fn() that rejects
    // inside a TanStack Query mutation is reported as a test failure.
    const original = api.bookEvent;
    api.bookEvent = async () => {
      throw new ApiError(422, 'NOT_ENOUGH_SEATS', 'Only 1 seat(s) left');
    };
    try {
      const { onClose } = open();

      await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat(s) left');
      expect(onClose).not.toHaveBeenCalled();
    } finally {
      api.bookEvent = original;
    }
  });
});
