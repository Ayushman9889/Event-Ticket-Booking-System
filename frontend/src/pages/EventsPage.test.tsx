import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { makeEvent, renderWithProviders } from '../test/utils';
import { EventsPage } from './EventsPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, listEvents: vi.fn(), searchEvents: vi.fn(), me: vi.fn() } };
});

describe('EventsPage', () => {
  beforeEach(() => {
    vi.mocked(api.listEvents).mockResolvedValue([
      makeEvent({ id: 'a', name: 'Rock Night' }),
      makeEvent({ id: 'b', name: 'Tech Summit', category: 'conference' }),
    ]);
    vi.mocked(api.searchEvents).mockResolvedValue([makeEvent({ id: 'b', name: 'Tech Summit', category: 'conference' })]);
  });

  it('features the next bookable event on the billboard', async () => {
    renderWithProviders(<EventsPage />);
    const billboard = await screen.findByRole('region', { name: /featured event/i });
    expect(within(billboard).getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(within(billboard).getByRole('link', { name: /more info/i })).toHaveAttribute('href', '/events/a');
  });

  it('shows all upcoming events', async () => {
    renderWithProviders(<EventsPage />);
    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tech Summit' })).toBeInTheDocument();
    expect(screen.getByText('2 events coming up')).toBeInTheDocument();
    expect(api.searchEvents).not.toHaveBeenCalled();
  });

  it('searches with the typed text', async () => {
    renderWithProviders(<EventsPage />);
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.type(screen.getByRole('searchbox', { name: /search events/i }), 'tech');

    await waitFor(() => expect(api.searchEvents).toHaveBeenCalledWith({ q: 'tech' }));
    expect(await screen.findByText('1 event found')).toBeInTheDocument();
  });

  it('filters by category chip', async () => {
    renderWithProviders(<EventsPage />);
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.click(screen.getByRole('button', { name: 'Conference' }));

    await waitFor(() => expect(api.searchEvents).toHaveBeenCalledWith({ category: 'conference' }));
  });

  it('filters by price range from the filters panel', async () => {
    renderWithProviders(<EventsPage />);
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.click(screen.getByRole('button', { name: /filters/i }));
    await userEvent.type(screen.getByLabelText(/max price/i), '1000');

    await waitFor(() => expect(api.searchEvents).toHaveBeenCalledWith({ maxPrice: '1000' }));
  });

  it('sorts events by price', async () => {
    renderWithProviders(<EventsPage />);
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.selectOptions(screen.getByLabelText(/sort by/i), 'price-asc');

    await waitFor(() => expect(api.searchEvents).toHaveBeenCalledWith({ sort: 'price-asc' }));
  });

  it('opens the booking dialog from a card', async () => {
    renderWithProviders(<EventsPage />);
    await userEvent.click((await screen.findAllByRole('button', { name: /book now/i }))[0]!);
    expect(screen.getByRole('dialog', { name: /book tickets/i })).toBeInTheDocument();
  });

  it('shows an empty state when nothing matches', async () => {
    vi.mocked(api.searchEvents).mockResolvedValue([]);
    renderWithProviders(<EventsPage />);
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.type(screen.getByRole('searchbox'), 'zzz');

    expect(await screen.findByText(/no events match your filters/i)).toBeInTheDocument();
  });
});
