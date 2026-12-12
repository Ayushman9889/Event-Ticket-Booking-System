import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, QrCode, TicketX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { canCancel } from '../lib/eventStatus';
import { formatDay, formatMonth, formatPrice, formatTime } from '../lib/format';
import type { Booking } from '../types';

function StatusBadge({ booking }: { booking: Booking }) {
  const base = 'rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.12em] uppercase';
  if (booking.status === 'cancelled') return <span className={`${base} bg-red/15 text-red`}>Cancelled</span>;
  if (new Date(booking.event.startsAt) <= new Date()) return <span className={`${base} bg-white/10 text-muted`}>Attended</span>;
  return <span className={`${base} bg-success/15 text-success`}>Confirmed</span>;
}

function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void }) {
  const muted = booking.status === 'cancelled';
  const live = booking.status === 'confirmed' && new Date(booking.event.startsAt) > new Date();
  return (
    <article data-testid={`booking-${booking.id}`} className={`flex overflow-visible rounded-lg border border-line bg-surface ${muted ? 'opacity-55' : ''}`}>
      {/* Date stub */}
      <div className={`flex w-24 shrink-0 flex-col items-center justify-center rounded-l-lg sm:w-32 ${live ? 'grain bg-ticket-red text-white' : 'bg-surface-2 text-ink'}`}>
        <span className="font-display text-5xl leading-none">{formatDay(booking.event.startsAt)}</span>
        <span className="mt-1 font-mono text-[10px] font-bold tracking-[0.2em] uppercase opacity-85">{formatMonth(booking.event.startsAt)}</span>
      </div>
      <div className="perforation-y text-muted" />
      <div className="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-3xl">{booking.event.name}</h3>
            <StatusBadge booking={booking} />
          </div>
          <p className="mt-1 font-mono text-xs text-muted">
            {booking.event.venue} · {formatTime(booking.event.startsAt)}
          </p>
          <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-muted">
            REF {booking.id.slice(-8).toUpperCase()} · {booking.tickets} TICKET{booking.tickets > 1 ? 'S' : ''} · {formatPrice(booking.totalPrice)}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {booking.status === 'confirmed' && (
            <Link to={`/bookings/${booking.id}/ticket`} className="btn-light">
              <QrCode className="size-4" /> View ticket
            </Link>
          )}
          {canCancel(booking) && (
            <button type="button" className="btn-ghost text-red hover:bg-red/10 hover:text-red" onClick={() => onCancel(booking)}>
              Cancel booking
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l-4 border-red bg-surface px-5 py-4">
      <div className="eyebrow">{label}</div>
      <div className="mt-1.5 font-display text-5xl leading-none">{value}</div>
    </div>
  );
}

export function MyBookingsPage() {
  const queryClient = useQueryClient();
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const bookings = useQuery({ queryKey: ['bookings', 'me'], queryFn: api.myBookings });

  const cancel = useMutation({
    mutationFn: (id: string) => api.cancelBooking(id),
    onSuccess: (b) => {
      toast.success(`Cancelled your booking for ${b.event.name}`, { description: `${b.tickets} ticket(s) released` });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setToCancel(null);
    },
    onError: (err) => {
      toast.error(errorMessage(err));
      setToCancel(null);
    },
  });

  if (bookings.isPending) return <FullPageSpinner />;
  if (bookings.isError) {
    return <EmptyState icon={CircleAlert} title="Couldn't load your bookings" description={errorMessage(bookings.error)} />;
  }

  const active = bookings.data.filter((b) => canCancel(b));
  const history = bookings.data.filter((b) => !canCancel(b));
  const spent = bookings.data.filter((b) => b.status === 'confirmed').reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="space-y-10">
      <section>
        <p className="eyebrow">Your ticket wallet</p>
        <h1 className="mt-2 text-7xl sm:text-8xl">
          My <span className="text-outline text-red">bookings</span>
        </h1>
      </section>

      {bookings.data.length === 0 ? (
        <EmptyState
          icon={TicketX}
          title="No bookings yet"
          description="When you book tickets they'll show up here, with a scannable e-ticket."
          action={<Link to="/" className="btn-primary">Browse events</Link>}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Upcoming bookings" value={String(active.length)} />
            <Stat label="Upcoming tickets" value={String(active.reduce((n, b) => n + b.tickets, 0))} />
            <Stat label="Total spent" value={formatPrice(spent)} />
          </div>

          <section className="space-y-4">
            <h2 className="text-4xl">Upcoming</h2>
            {active.length ? (
              active.map((b) => <BookingCard key={b.id} booking={b} onCancel={setToCancel} />)
            ) : (
              <p className="text-sm text-muted">Nothing upcoming. Time to book something good.</p>
            )}
          </section>

          {history.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-4xl text-muted">Past &amp; cancelled</h2>
              {history.map((b) => <BookingCard key={b.id} booking={b} onCancel={setToCancel} />)}
            </section>
          )}
        </>
      )}

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${toCancel.tickets} ticket(s) for ${toCancel.event.name} will be released to other guests.`}
          confirmLabel="Yes, cancel booking"
          cancelLabel="Keep booking"
          pending={cancel.isPending}
          onConfirm={() => cancel.mutate(toCancel.id)}
          onClose={() => setToCancel(null)}
        />
      )}
    </div>
  );
}
