import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CalendarDays, CircleAlert, Clock, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookingDialog } from '../components/BookingDialog';
import { CategoryArt, CategoryPill } from '../components/CategoryArt';
import { EmptyState } from '../components/EmptyState';
import { SeatsBadge } from '../components/EventCard';
import { ShareActions } from '../components/ShareActions';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { getBookability } from '../lib/eventStatus';
import { formatDateTime, formatPrice, formatTime } from '../lib/format';

const blockerLabel = { 'sold-out': 'Sold out', started: 'Event started' } as const;

/** Countdown text like "in 3 days" / "in 5 hours". */
function startsIn(iso: string): string | null {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return null;
  const hours = Math.round(ms / 3_600_000);
  if (hours < 24) return `Starts in ${hours} hour${hours === 1 ? '' : 's'}`;
  const days = Math.round(hours / 24);
  return `Starts in ${days} day${days === 1 ? '' : 's'}`;
}

export function EventDetailsPage() {
  const { id = '' } = useParams();
  const [booking, setBooking] = useState(false);
  const event = useQuery({ queryKey: ['events', 'detail', id], queryFn: () => api.getEvent(id) });

  if (event.isPending) return <FullPageSpinner />;
  if (event.isError) {
    return <EmptyState icon={CircleAlert} title="Event not found" description={errorMessage(event.error)} action={<Link to="/" className="btn-primary">Back to events</Link>} />;
  }

  const e = event.data;
  const { canBook, reason } = getBookability(e);
  const countdown = startsIn(e.startsAt);

  return (
    <div className="space-y-8">
      <Link to="/" className="btn-ghost -ml-3">
        <ArrowLeft className="size-4" /> All events
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <article>
          <CategoryArt category={e.category} className="h-56 rounded-3xl sm:h-72" iconClass="size-48" />
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <CategoryPill category={e.category} />
            <span className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-xs text-muted">{e.code}</span>
            {countdown && <span className="text-sm text-muted">· {countdown}</span>}
          </div>
          <h1 className="mt-4 text-4xl leading-tight font-medium sm:text-5xl">{e.name}</h1>
          {e.description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{e.description}</p>}

          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: CalendarDays, label: 'Date', value: formatDateTime(e.startsAt).split(',').slice(0, 3).join(',') },
              { icon: Clock, label: 'Time', value: formatTime(e.startsAt) },
              { icon: MapPin, label: 'Venue', value: e.venue },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-surface-2 p-4">
                <dt className="eyebrow flex items-center gap-1.5">
                  <Icon className="size-3.5" /> {label}
                </dt>
                <dd className="mt-1.5 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card">
            <div className="p-6">
              <div className="eyebrow">Tickets from</div>
              <div className="mt-1 font-serif text-4xl font-medium">{formatPrice(e.price)}</div>
              <div className="mt-3">
                <SeatsBadge seats={e.seatsAvailable} />
              </div>
            </div>
            <div className="perforation" />
            <div className="space-y-3 p-6">
              <button type="button" className="btn-primary h-12 w-full" disabled={!canBook} onClick={() => setBooking(true)}>
                <Ticket className="size-4" /> {reason ? blockerLabel[reason] : 'Book now'}
              </button>
              <ShareActions event={e} />
            </div>
          </div>
        </aside>
      </div>

      {booking && <BookingDialog event={e} onClose={() => setBooking(false)} />}
    </div>
  );
}
