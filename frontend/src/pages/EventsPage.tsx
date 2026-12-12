import { useQuery } from '@tanstack/react-query';
import { CalendarX2, CircleAlert } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { BookingDialog } from '../components/BookingDialog';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { EventFilters } from '../components/EventFilters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { hasActiveFilters } from '../lib/filters';
import type { EventSearch, TicketEvent } from '../types';

function CardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="h-28 animate-pulse bg-surface-2" />
      <div className="space-y-3 p-5">
        <div className="h-6 w-2/3 animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
        <div className="h-10 animate-pulse rounded-full bg-surface-2" />
      </div>
    </div>
  );
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

/** Dashboard: upcoming events with search, sort & filters. */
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

  return (
    <div className="space-y-10">
      <section className="max-w-2xl">
        <p className="eyebrow">
          {greeting()}, {user?.name?.split(' ')[0]}
        </p>
        <h1 className="mt-3 text-4xl leading-[1.05] font-medium sm:text-6xl">
          What&apos;s on <em className="text-accent">next.</em>
        </h1>
        <p className="mt-4 text-muted">Concerts, conferences, sports and theatre, hand-picked and ready to book.</p>
      </section>

      <EventFilters value={filters} onChange={setFilters} />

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
          action={filtering && <button className="btn-secondary" onClick={() => setFilters({})}>Clear filters</button>}
        />
      ) : (
        <>
          <p className="eyebrow" aria-live="polite">
            {events.data.length} event{events.data.length === 1 ? '' : 's'} {filtering ? 'found' : 'coming up'}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.data.map((event) => (
              <EventCard key={event.id} event={event} onBook={setBooking} />
            ))}
          </div>
        </>
      )}

      {booking && <BookingDialog event={booking} onClose={() => setBooking(null)} />}
    </div>
  );
}
