import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { makeEvent, renderWithProviders } from '../test/utils';
import { EventDetailsPage } from './EventDetailsPage';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, getEvent: vi.fn(), me: vi.fn() } };
});

const renderAt = () =>
  renderWithProviders(
    <Routes>
      <Route path="/events/:id" element={<EventDetailsPage />} />
    </Routes>,
    { route: '/events/evt-7' },
  );

describe('EventDetailsPage', () => {
  it('shows the full event details and lets the user book', async () => {
    vi.mocked(api.getEvent).mockResolvedValue(
      makeEvent({ id: 'evt-7', name: 'Derby Day', description: 'The season decider.', venue: 'City Stadium' }),
    );
    renderAt();

    expect(await screen.findByRole('heading', { name: 'Derby Day' })).toBeInTheDocument();
    expect(api.getEvent).toHaveBeenCalledWith('evt-7');
    expect(screen.getByText('The season decider.')).toBeInTheDocument();
    expect(screen.getByText('City Stadium')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /book now/i }));
    expect(screen.getByRole('dialog', { name: /book tickets/i })).toBeInTheDocument();
  });

  it('disables booking for a sold-out event', async () => {
    vi.mocked(api.getEvent).mockResolvedValue(makeEvent({ seatsAvailable: 0 }));
    renderAt();
    expect(await screen.findByRole('button', { name: /sold out/i })).toBeDisabled();
  });
});
