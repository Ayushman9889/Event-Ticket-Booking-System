import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CircleAlert, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Barcode } from '../components/Barcode';
import { BookingDialog } from '../components/BookingDialog';
import { CategoryArt, CategoryPill } from '../components/CategoryArt';
import { EmptyState } from '../components/EmptyState';
import { SeatsBadge } from '../components/EventCard';
import { ShareActions } from '../components/ShareActions';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { getBookability } from '../lib/eventStatus';
import { formatPrice, formatTime, splitTitle } from '../lib/format';

const blockerLabel = { 'sold-out': 'Sold out', started: 'Event started' } as const;

/** Countdown text like "Starts in 3 days". */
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
  const [lead, last] = splitTitle(e.name);
  const date = new Date(e.startsAt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-8">
      <Link to="/" className="btn-ghost -ml-3">
        <ArrowLeft className="size-4" /> All events
      </Link>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <article>
          <div className="grain relative h-64 overflow-hidden rounded-xl bg-ticket-red sm:h-80">
            <CategoryArt category={e.category} tone="red" className="absolute inset-0" iconClass="size-64" />
            <div className="absolute top-5 left-6">
              <CategoryPill category={e.category} tone="red" />
            </div>
            {countdown && (
              <div className="absolute bottom-5 left-6 font-display text-3xl text-white">
                {countdown}
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <span className="rounded-sm border border-line-strong px-2 py-1 font-mono text-[11px] tracking-widest text-muted">{e.code}</span>
          </div>
          <h1 className="mt-3 text-7xl sm:text-8xl">
            {lead}
            {last && (
              <>
                {' '}
                <span className="text-outline text-red">{last}</span>
              </>
            )}
          </h1>
          {e.description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{e.description}</p>}

          <dl className="mt-10 grid border-y border-line sm:grid-cols-3">
            {[
              { label: 'Date', value: date },
              { label: 'Doors', value: formatTime(e.startsAt) },
              { label: 'Venue', value: e.venue },
            ].map(({ label, value }, i) => (
              <div key={label} className={`py-5 sm:px-5 ${i > 0 ? 'border-t border-line sm:border-t-0 sm:border-l' : 'sm:pl-0'}`}>
                <dt className="eyebrow">{label}</dt>
                <dd className="mt-1.5 font-display text-3xl leading-none">{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        {/* Purchase ticket */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-line bg-surface">
            <div className="px-6 pt-5 pb-4">
              <Barcode value={e.code} className="h-10 w-full text-ink/80" />
            </div>
            <div className="perforation text-muted" />
            <div className="p-6">
              <div className="eyebrow">Admit one</div>
              <div className="mt-1 font-display text-6xl leading-none">{formatPrice(e.price)}</div>
              <div className="mt-3">
                <SeatsBadge seats={e.seatsAvailable} />
              </div>
              <button type="button" className="btn-primary mt-6 h-12 w-full text-base" disabled={!canBook} onClick={() => setBooking(true)}>
                <Ticket className="size-5" /> {reason ? blockerLabel[reason] : 'Book now'}
              </button>
              <div className="mt-3">
                <ShareActions event={e} />
              </div>
            </div>
          </div>
        </aside>
      </div>

      {booking && <BookingDialog event={e} onClose={() => setBooking(false)} />}
    </div>
  );
}
