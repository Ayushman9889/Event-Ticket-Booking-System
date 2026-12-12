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
      <div className="h-36 animate-pulse bg-white/5" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded bg-white/10" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-white/5" />
        <div className="h-4 w-3/5 animate-pulse rounded bg-white/5" />
        <div className="h-10 animate-pulse rounded-xl bg-white/5" />
      </div>
    </div>
  );
}

/** Dashboard: upcoming events with search & filters. */
export function EventsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<EventSearch>({});
  const [booking, setBooking] = useState<TicketEvent | null>(null);
  const debounced = useDebouncedValue(filters, 300);
  const searching = hasActiveFilters(debounced);

  const events = useQuery({
    queryKey: ['events', 'upcoming', debounced],
    queryFn: () => (searching ? api.searchEvents(debounced) : api.listEvents()),
    placeholderData: (prev) => prev,
  });

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold text-violet-300">Hey {user?.name?.split(' ')[0]} 👋</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Discover <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">upcoming events</span>
        </h1>
        <p className="mt-2 text-slate-400">Concerts, conferences, sports, theatre and more. Book before seats run out.</p>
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
          title={searching ? 'No events match your filters' : 'No upcoming events yet'}
          description={searching ? 'Try a different search or clear the filters.' : 'Check back soon - new events are added regularly.'}
          action={searching && <button className="btn-secondary" onClick={() => setFilters({})}>Clear filters</button>}
        />
      ) : (
        <>
          <p className="text-sm text-slate-500" aria-live="polite">
            {events.data.length} event{events.data.length === 1 ? '' : 's'} {searching ? 'found' : 'coming up'}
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
