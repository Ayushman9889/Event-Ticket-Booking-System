import { useQuery } from '@tanstack/react-query';
import { CalendarX2, CircleAlert, Info, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Barcode } from '../components/Barcode';
import { BookingDialog } from '../components/BookingDialog';
import { CategoryArt, categoryStyle } from '../components/CategoryArt';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { EventFilters } from '../components/EventFilters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { getBookability } from '../lib/eventStatus';
import { hasActiveFilters } from '../lib/filters';
import { formatDateTime, formatPrice, splitTitle } from '../lib/format';
import type { EventSearch, TicketEvent } from '../types';

function CardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="h-16 animate-pulse bg-surface-2" />
      <div className="h-32 animate-pulse bg-surface-3/40" />
      <div className="space-y-3 p-5">
        <div className="h-8 w-2/3 animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
        <div className="h-10 animate-pulse rounded bg-surface-2" />
      </div>
    </div>
  );
}

/** Netflix-style billboard for the next bookable event. */
function Billboard({ event, onBook }: { event: TicketEvent; onBook: (e: TicketEvent) => void }) {
  const [lead, last] = splitTitle(event.name);
  const { label } = categoryStyle(event.category);
  return (
    <section className="relative overflow-hidden rounded-xl border border-line bg-surface" aria-label="Featured event">
      <div className="grain absolute inset-y-0 right-0 hidden w-[46%] bg-ticket-red md:block" aria-hidden="true">
        <CategoryArt category={event.category} tone="red" className="absolute inset-0" iconClass="size-72" />
        <div className="absolute top-6 right-6 left-10">
          <Barcode value={event.code} className="h-12 w-full text-black/80" />
        </div>
      </div>
      {/* Fade from black into the red artwork */}
      <div className="absolute inset-y-0 left-[38%] hidden w-[30%] bg-gradient-to-r from-surface to-transparent md:block" aria-hidden="true" />

      <div className="relative max-w-xl p-7 sm:p-12">
        <div className="flex items-center gap-3">
          <span className="font-display text-xl tracking-[0.12em] text-red">Featured</span>
          <span className="h-4 w-px bg-line-strong" />
          <span className="eyebrow">{label}</span>
        </div>
        <h2 className="mt-4 text-7xl sm:text-8xl">
          {lead}
          {last && (
            <>
              {' '}
              <span className="text-outline">{last}</span>
            </>
          )}
        </h2>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tracking-wide text-ink-soft">
          <span>{formatDateTime(event.startsAt)}</span>
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5" /> {event.venue}
          </span>
        </p>
        {event.description && <p className="mt-4 line-clamp-2 text-base text-muted">{event.description}</p>}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary h-12 px-7 text-base" onClick={() => onBook(event)}>
            <Ticket className="size-5" /> Book now · {formatPrice(event.price)}
          </button>
          <Link to={`/events/${event.id}`} className="btn-secondary h-12 px-6 text-base">
            <Info className="size-5" /> More info
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Dashboard: featured event, then the full programme with search, sort & filters. */
export function EventsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<EventSearch>({});
  const [booking, setBooking] = useState<TicketEvent | null>(null);
  const debounced = useDebouncedValue(filters, 300);
  const searching = hasActiveFilters(debounced);
  const filtering = hasActiveFilters({ ...debounced, sort: undefined });

  const events = useQuery({
    queryKey: ['events', 'upcoming', debounced],
    queryFn: () => (searching ? api.searchEvents(debounced) : api.listEvents()),
    placeholderData: (prev) => prev,
  });

  // When simply browsing, the next bookable event is featured on the billboard.
  const featured = !searching ? events.data?.find((e) => getBookability(e).canBook) : undefined;
  const grid = events.data?.filter((e) => e !== featured) ?? [];

  return (
    <div className="space-y-10">
      {featured ? (
        <Billboard event={featured} onBook={setBooking} />
      ) : (
        <section>
          <p className="eyebrow">Hey {user?.name?.split(' ')[0]}</p>
          <h1 className="mt-2 text-6xl sm:text-7xl">
            Now <span className="text-outline text-red">showing</span>
          </h1>
        </section>
      )}

      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-5xl">
            {filtering ? 'Search results' : 'Upcoming'} <span className="text-red">·</span>
          </h2>
          {events.data && events.data.length > 0 && (
            <p className="eyebrow pb-1.5" aria-live="polite">
              {events.data.length} event{events.data.length === 1 ? '' : 's'} {filtering ? 'found' : 'coming up'}
            </p>
          )}
        </div>
        <EventFilters value={filters} onChange={setFilters} />
      </div>

      {events.isError ? (
        <EmptyState icon={CircleAlert} title="Couldn't load events" description={errorMessage(events.error)} />
      ) : events.isPending ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : events.data.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title={filtering ? 'No events match your filters' : 'No upcoming events yet'}
          description={filtering ? 'Try a different search or clear the filters.' : 'Check back soon. New events are added regularly.'}
          action={filtering && <button className="btn-primary" onClick={() => setFilters({})}>Clear filters</button>}
        />
      ) : (
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((event, i) => (
            <div key={event.id} className="animate-rise h-full" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
              <EventCard event={event} onBook={setBooking} tone={i % 3 === 1 ? 'red' : 'black'} />
            </div>
          ))}
        </div>
      )}

      {booking && <BookingDialog event={booking} onClose={() => setBooking(null)} />}
    </div>
  );
}
