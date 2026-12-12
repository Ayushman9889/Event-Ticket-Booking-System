import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, MapPin, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { formatDateTime, formatPrice } from '../lib/format';
import type { TicketEvent } from '../types';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

interface BookingDialogProps {
  event: TicketEvent;
  onClose: () => void;
}

/** Lets the user pick a ticket quantity and confirm a booking. */
export function BookingDialog({ event, onClose }: BookingDialogProps) {
  const queryClient = useQueryClient();
  const max = event.seatsAvailable;
  const [tickets, setTickets] = useState(1);
  const clamp = (n: number) => Math.min(Math.max(Math.floor(n) || 1, 1), max);

  const booking = useMutation({
    mutationFn: () => api.bookEvent(event.id, tickets),
    onSuccess: (result) => {
      toast.success(`Booked ${result.tickets} ticket(s) for ${event.name}`, {
        description: `Total ${formatPrice(result.totalPrice)} · see My Bookings`,
      });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      onClose();
    },
  });

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="font-semibold text-white">{event.name}</p>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
          <MapPin className="size-4" /> {event.venue}
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
          <CalendarDays className="size-4" /> {formatDateTime(event.startsAt)}
        </p>
      </div>

      <form
        className="mt-5"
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
            className="input w-20 text-center text-lg font-bold"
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
          <span className="text-sm text-slate-400">of {max} available</span>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-violet-500/10 px-4 py-3">
          <span className="text-sm text-slate-300">
            {tickets} × {formatPrice(event.price)}
          </span>
          <span className="text-xl font-extrabold text-white" data-testid="booking-total">
            {formatPrice(tickets * event.price)}
          </span>
        </div>

        {booking.isError && (
          <p role="alert" className="mt-4 rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {errorMessage(booking.error)}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Not now
          </button>
          <button type="submit" className="btn-primary" disabled={booking.isPending}>
            {booking.isPending && <Spinner />} Confirm booking
          </button>
        </div>
      </form>
    </Modal>
  );
}
