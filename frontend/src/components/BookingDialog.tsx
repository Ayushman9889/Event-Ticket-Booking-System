import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, MapPin, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { formatDateTime, formatPrice } from '../lib/format';
import type { TicketEvent } from '../types';
import { ErrorAlert } from './Alert';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

interface BookingDialogProps {
  event: TicketEvent;
  onClose: () => void;
}

/** Lets the user pick a ticket quantity and confirm a booking. */
export function BookingDialog({ event, onClose }: BookingDialogProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const max = event.seatsAvailable;
  const [tickets, setTickets] = useState(1);
  const clamp = (n: number) => Math.min(Math.max(Math.floor(n) || 1, 1), max);

  const booking = useMutation({
    mutationFn: () => api.bookEvent(event.id, tickets),
    onSuccess: (result) => {
      toast.success(`You're going to ${event.name}!`, {
        description: `${result.tickets} ticket(s) · ${formatPrice(result.totalPrice)}`,
        action: { label: 'View ticket', onClick: () => navigate(`/bookings/${result.id}/ticket`) },
      });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      onClose();
    },
  });

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <div className="grain rounded-md bg-ticket-red p-4 text-white">
        <p className="font-display text-3xl leading-none">{event.name}</p>
        <p className="mt-2 flex items-center gap-2 font-mono text-xs text-white/85">
          <MapPin className="size-3.5" /> {event.venue}
        </p>
        <p className="mt-1 flex items-center gap-2 font-mono text-xs text-white/85">
          <CalendarDays className="size-3.5" /> {formatDateTime(event.startsAt)}
        </p>
      </div>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          booking.mutate();
        }}
      >
        <label htmlFor="tickets" className="label">
          Number of tickets
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn-secondary size-11 p-0"
            aria-label="Decrease tickets"
            disabled={tickets <= 1}
            onClick={() => setTickets((t) => clamp(t - 1))}
          >
            <Minus className="size-4" />
          </button>
          <input
            id="tickets"
            type="number"
            inputMode="numeric"
            min={1}
            max={max}
            value={tickets}
            onChange={(e) => setTickets(clamp(Number(e.target.value)))}
            className="input w-20 text-center font-display text-3xl leading-none"
          />
          <button
            type="button"
            className="btn-secondary size-11 p-0"
            aria-label="Increase tickets"
            disabled={tickets >= max}
            onClick={() => setTickets((t) => clamp(t + 1))}
          >
            <Plus className="size-4" />
          </button>
          <span className="text-sm text-muted">of {max} available</span>
        </div>

        <div className="perforation mt-6 mb-4 text-muted" />
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-xs text-muted">
            {tickets} × {formatPrice(event.price)}
          </span>
          <span className="font-display text-5xl leading-none text-red" data-testid="booking-total">
            {formatPrice(tickets * event.price)}
          </span>
        </div>

        {booking.isError && <ErrorAlert className="mt-4">{errorMessage(booking.error)}</ErrorAlert>}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Not now
          </button>
          <button type="submit" className="btn-primary px-6" disabled={booking.isPending}>
            {booking.isPending && <Spinner />} Confirm booking
          </button>
        </div>
      </form>
    </Modal>
  );
}
