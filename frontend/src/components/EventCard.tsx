import { Armchair, Clock, MapPin } from 'lucide-react';
import { getBookability, LOW_SEATS_THRESHOLD } from '../lib/eventStatus';
import { formatDateTime, formatDay, formatMonth, formatPrice } from '../lib/format';
import type { TicketEvent } from '../types';
import { CategoryArt, categoryStyle } from './CategoryArt';

interface EventCardProps {
  event: TicketEvent;
  onBook: (event: TicketEvent) => void;
}

const buttonLabels = { 'sold-out': 'Sold out', started: 'Event started' } as const;

function SeatsBadge({ seats }: { seats: number }) {
  if (seats <= 0) {
    return <span className="rounded-full bg-slate-950/70 px-2.5 py-1 text-xs font-semibold text-slate-300">Sold out</span>;
  }
  if (seats <= LOW_SEATS_THRESHOLD) {
    return (
      <span className="rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950 shadow">
        Only {seats} left
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 rounded-full bg-slate-950/50 px-2.5 py-1 text-xs font-medium text-white">
      <Armchair className="size-3.5" /> {seats} seats left
    </span>
  );
}

export function EventCard({ event, onBook }: EventCardProps) {
  const { canBook, reason } = getBookability(event);
  const { label } = categoryStyle(event.category);

  return (
    <article className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:shadow-violet-500/10">
      <div className="relative">
        <CategoryArt category={event.category} className="h-36 transition duration-500 group-hover:scale-105" />
        <div className="absolute top-3 left-3 rounded-xl bg-white px-3 py-1.5 text-center text-slate-900 shadow-lg">
          <div className="text-xl leading-none font-extrabold">{formatDay(event.startsAt)}</div>
          <div className="text-[11px] font-bold tracking-wider text-violet-600 uppercase">{formatMonth(event.startsAt)}</div>
        </div>
        <span className="absolute top-3 right-3 rounded-full bg-slate-950/50 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          {label}
        </span>
        <div className="absolute right-3 bottom-3">
          <SeatsBadge seats={event.seatsAvailable} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-white">{event.name}</h3>
        <ul className="mt-2 space-y-1.5 text-sm text-slate-400">
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-violet-400" />
            <span className="line-clamp-1">{event.venue}</span>
          </li>
          <li className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-violet-400" />
            <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
          </li>
        </ul>
        {event.description && <p className="mt-3 line-clamp-2 text-sm text-slate-400">{event.description}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Per ticket</div>
            <div className="text-xl font-extrabold text-white">{formatPrice(event.price)}</div>
          </div>
          <button type="button" className="btn-primary" disabled={!canBook} onClick={() => onBook(event)}>
            {reason ? buttonLabels[reason] : 'Book now'}
          </button>
        </div>
      </div>
    </article>
  );
}
