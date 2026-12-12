import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, CircleAlert, MapPin, Ticket, TicketX, Wallet } from 'lucide-react';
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
import { formatDateTime, formatPrice } from '../lib/format';
import type { Booking } from '../types';

function StatusBadge({ booking }: { booking: Booking }) {
  if (booking.status === 'cancelled') {
    return <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300">Cancelled</span>;
  }
  if (new Date(booking.event.startsAt) <= new Date()) {
    return <span className="rounded-full bg-slate-500/20 px-2.5 py-1 text-xs font-semibold text-slate-300">Attended</span>;
  }
  return <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">Confirmed</span>;
}

function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void }) {
  const muted = booking.status === 'cancelled';
  return (
    <article
      data-testid={`booking-${booking.id}`}
      className={`card flex flex-col overflow-hidden sm:flex-row ${muted ? 'opacity-70' : ''}`}
    >
      <CategoryArt category={booking.event.category} className="h-24 sm:h-auto sm:w-40 sm:shrink-0" />
      <div className="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-white">{booking.event.name}</h3>
            <StatusBadge booking={booking} />
          </div>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-400">
            <CalendarDays className="size-4 text-violet-400" /> {formatDateTime(booking.event.startsAt)}
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
            <MapPin className="size-4 text-violet-400" /> {booking.event.venue}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Booked {formatDateTime(booking.bookedAt)} · Ref {booking.id.slice(-8).toUpperCase()}
          </p>
        </div>
        <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:justify-center">
          <div className="text-right">
            <div className="text-xs text-slate-500">
              {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
            </div>
            <div className="text-xl font-extrabold text-white">{formatPrice(booking.totalPrice)}</div>
          </div>
          {canCancel(booking) && (
            <button type="button" className="btn-secondary text-rose-300 hover:bg-rose-500/10" onClick={() => onCancel(booking)}>
              Cancel booking
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Ticket; label: string; value: string }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <div className="grid size-11 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
        <Icon className="size-5" />
      </div>
      <div>
        <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</div>
        <div className="text-xl font-extrabold text-white">{value}</div>
      </div>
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
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">My bookings</h1>
        <p className="mt-2 text-slate-400">Your tickets, all in one place.</p>
      </section>

      {bookings.data.length === 0 ? (
        <EmptyState
          icon={TicketX}
          title="No bookings yet"
          description="When you book tickets they'll show up here."
          action={<Link to="/" className="btn-primary">Browse events</Link>}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon={Ticket} label="Upcoming bookings" value={String(active.length)} />
            <Stat icon={CalendarDays} label="Upcoming tickets" value={String(active.reduce((n, b) => n + b.tickets, 0))} />
            <Stat icon={Wallet} label="Total spent" value={formatPrice(spent)} />
          </div>

          <section className="space-y-4">
            <h2 className="text-sm font-bold tracking-wider text-slate-400 uppercase">Upcoming</h2>
            {active.length ? (
              active.map((b) => <BookingCard key={b.id} booking={b} onCancel={setToCancel} />)
            ) : (
              <p className="text-sm text-slate-500">Nothing upcoming. Time to book something fun!</p>
            )}
          </section>

          {history.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-bold tracking-wider text-slate-400 uppercase">Past &amp; cancelled</h2>
              {history.map((b) => <BookingCard key={b.id} booking={b} onCancel={setToCancel} />)}
            </section>
          )}
        </>
      )}

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${toCancel.tickets} ticket(s) for ${toCancel.event.name} will be released and can't be recovered.`}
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
