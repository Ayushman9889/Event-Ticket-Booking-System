import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, QrCode, TicketX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { CategoryArt } from '../components/CategoryArt';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { canCancel } from '../lib/eventStatus';
import { formatDay, formatMonth, formatPrice, formatTime } from '../lib/format';
import type { Booking } from '../types';

function StatusBadge({ booking }: { booking: Booking }) {
  if (booking.status === 'cancelled') {
    return <span className="rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">Cancelled</span>;
  }
  if (new Date(booking.event.startsAt) <= new Date()) {
    return <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-muted">Attended</span>;
  }
  return <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">Confirmed</span>;
}

function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void }) {
  const muted = booking.status === 'cancelled';
  return (
    <article data-testid={`booking-${booking.id}`} className={`card flex overflow-hidden ${muted ? 'opacity-60' : ''}`}>
      <div className="relative w-20 shrink-0 sm:w-28">
        <CategoryArt category={booking.event.category} className="absolute inset-0" iconClass="size-16" />
        <div className="relative flex h-full flex-col items-center justify-center">
          <span className="font-serif text-3xl leading-none font-medium">{formatDay(booking.event.startsAt)}</span>
          <span className="eyebrow mt-1 text-ink">{formatMonth(booking.event.startsAt)}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 border-l border-dashed border-line-strong p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-medium">{booking.event.name}</h3>
            <StatusBadge booking={booking} />
          </div>
          <p className="mt-1 text-sm text-muted">
            {booking.event.venue} · {formatTime(booking.event.startsAt)}
          </p>
          <p className="mt-2 font-mono text-[11px] tracking-wider text-muted">
            REF {booking.id.slice(-8).toUpperCase()} · {booking.tickets} TICKET{booking.tickets > 1 ? 'S' : ''} · {formatPrice(booking.totalPrice)}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {booking.status === 'confirmed' && (
            <Link to={`/bookings/${booking.id}/ticket`} className="btn-secondary">
              <QrCode className="size-4" /> View ticket
            </Link>
          )}
          {canCancel(booking) && (
            <button type="button" className="btn-ghost text-danger hover:bg-danger-soft hover:text-danger" onClick={() => onCancel(booking)}>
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
    <div className="rounded-2xl bg-surface-2 p-5">
      <div className="eyebrow">{label}</div>
      <div className="mt-2 font-serif text-3xl font-medium">{value}</div>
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
        <p className="eyebrow">Your wallet</p>
        <h1 className="mt-3 text-4xl font-medium sm:text-6xl">My bookings</h1>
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
            <h2 className="eyebrow">Upcoming</h2>
            {active.length ? (
              active.map((b) => <BookingCard key={b.id} booking={b} onCancel={setToCancel} />)
            ) : (
              <p className="text-sm text-muted">Nothing upcoming. Time to book something good.</p>
            )}
          </section>

          {history.length > 0 && (
            <section className="space-y-4">
              <h2 className="eyebrow">Past &amp; cancelled</h2>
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
