import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { inDays, makeEvent } from '../test/utils';
import { EventCard } from './EventCard';

describe('EventCard', () => {
  it('shows the key event details', () => {
    render(<EventCard event={makeEvent({ name: 'Jazz Night', venue: 'Blue Note', price: 1250 })} onBook={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Jazz Night' })).toBeInTheDocument();
    expect(screen.getByText('Blue Note')).toBeInTheDocument();
    expect(screen.getByText(/1,250/)).toBeInTheDocument();
  });

  it('calls onBook when the Book button is clicked', async () => {
    const onBook = vi.fn();
    const event = makeEvent();
    render(<EventCard event={event} onBook={onBook} />);

    await userEvent.click(screen.getByRole('button', { name: /book/i }));
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables the button when the event is sold out', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} onBook={vi.fn()} />);
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables the button when the event has already started', () => {
    render(<EventCard event={makeEvent({ startsAt: inDays(-1) })} onBook={vi.fn()} />);
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('warns when only a few seats are left', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 3 })} onBook={vi.fn()} />);
    expect(screen.getByText(/only 3 left/i)).toBeInTheDocument();
  });
});
