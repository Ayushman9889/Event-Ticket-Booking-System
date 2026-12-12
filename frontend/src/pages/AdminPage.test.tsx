import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { makeEvent, renderWithProviders } from '../test/utils';
import { AdminPage } from './AdminPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    api: {
      ...actual.api,
      me: vi.fn(),
      listEvents: vi.fn(),
      createEvent: vi.fn(),
      updateEvent: vi.fn(),
      deleteEvent: vi.fn(),
      addSeats: vi.fn(),
    },
  };
});

const event = makeEvent({ id: 'e1', name: 'Rock Night', code: 'ROCK-1', seatsAvailable: 20 });

describe('AdminPage', () => {
  beforeEach(() => {
    vi.mocked(api.listEvents).mockResolvedValue([event]);
  });

  it('lists all events including past ones', async () => {
    renderWithProviders(<AdminPage />);
    expect(await screen.findByText('Rock Night')).toBeInTheDocument();
    expect(api.listEvents).toHaveBeenCalledWith({ includePast: true });
  });

  it('creates an event from the form', async () => {
    vi.mocked(api.createEvent).mockResolvedValue(makeEvent({ name: 'New Gig' }));
    renderWithProviders(<AdminPage />);
    await userEvent.click(await screen.findByRole('button', { name: /new event/i }));

    await userEvent.type(screen.getByLabelText('Event name'), 'New Gig');
    await userEvent.type(screen.getByLabelText('Event code'), 'GIG-1');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'sports');
    await userEvent.type(screen.getByLabelText('Venue'), 'Stadium');
    await userEvent.type(screen.getByLabelText('Date & time'), '2030-05-01T19:30');
    await userEvent.type(screen.getByLabelText(/ticket price/i), '250');
    await userEvent.type(screen.getByLabelText('Seats available'), '100');
    await userEvent.click(screen.getByRole('button', { name: 'Create event' }));

    await waitFor(() =>
      expect(api.createEvent).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'New Gig', code: 'GIG-1', category: 'sports', price: 250, seatsAvailable: 100 }),
      ),
    );
  });

  it('edits an existing event with prefilled values', async () => {
    vi.mocked(api.updateEvent).mockResolvedValue({ ...event, name: 'Rock Night II' });
    renderWithProviders(<AdminPage />);
    await userEvent.click(await screen.findByRole('button', { name: /edit rock night/i }));

    const name = screen.getByLabelText('Event name');
    expect(name).toHaveValue('Rock Night');
    await userEvent.clear(name);
    await userEvent.type(name, 'Rock Night II');
    await userEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => expect(api.updateEvent).toHaveBeenCalledWith('e1', expect.objectContaining({ name: 'Rock Night II' })));
  });

  it('adds seats', async () => {
    vi.mocked(api.addSeats).mockResolvedValue({ ...event, seatsAvailable: 45 });
    renderWithProviders(<AdminPage />);
    await userEvent.click(await screen.findByRole('button', { name: /add seats to rock night/i }));

    const input = screen.getByLabelText(/seats to add/i);
    await userEvent.clear(input);
    await userEvent.type(input, '25');
    await userEvent.click(screen.getByRole('button', { name: /^add seats$/i }));

    await waitFor(() => expect(api.addSeats).toHaveBeenCalledWith('e1', 25));
  });

  it('deletes an event after confirmation', async () => {
    vi.mocked(api.deleteEvent).mockResolvedValue(undefined);
    renderWithProviders(<AdminPage />);
    await userEvent.click(await screen.findByRole('button', { name: /delete rock night/i }));
    await userEvent.click(screen.getByRole('button', { name: /delete event/i }));

    await waitFor(() => expect(api.deleteEvent).toHaveBeenCalledWith('e1'));
  });
});
