import { Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBookability, LOW_SEATS_THRESHOLD } from '../lib/eventStatus';
import { formatDay, formatMonth, formatPrice, formatTime, formatWeekday } from '../lib/format';
import type { TicketEvent } from '../types';
import { CategoryArt, CategoryPill } from './CategoryArt';

interface EventCardProps {
  event: TicketEvent;
  onBook: (event: TicketEvent) => void;
}

const buttonLabels = { 'sold-out': 'Sold out', started: 'Event started' } as const;

export function SeatsBadge({ seats }: { seats: number }) {
  if (seats <= 0) {
    return <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-muted">Sold out</span>;
  }
  if (seats <= LOW_SEATS_THRESHOLD) {
    return (
      <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning">
        Only {seats} left
      </span>
    );
  }
  return <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">{seats} seats left</span>;
}

/** An event rendered as a paper ticket: details on top, a perforated stub with price and action below. */
export function EventCard({ event, onBook }: EventCardProps) {
  const { canBook, reason } = getBookability(event);

  return (
    <article className="card group flex flex-col transition duration-300 hover:-translate-y-0.5 hover:border-line-strong">
      <div className="relative">
        <CategoryArt category={event.category} className="h-28 rounded-t-2xl" />
        <div className="absolute top-4 left-4 flex items-end gap-2">
          <span className="font-serif text-5xl leading-none font-medium">{formatDay(event.startsAt)}</span>
          <span className="pb-1 leading-tight">
            <span className="eyebrow block text-ink">{formatMonth(event.startsAt)}</span>
            <span className="eyebrow block">{formatWeekday(event.startsAt)}</span>
          </span>
        </div>
        <div className="absolute top-4 right-4">
          <CategoryPill category={event.category} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <h3 className="line-clamp-1 text-[1.35rem] leading-snug font-medium">
          <Link to={`/events/${event.id}`} className="decoration-line-strong underline-offset-4 hover:underline">
            {event.name}
          </Link>
        </h3>
        <ul className="mt-2 space-y-1 text-sm text-muted">
          <li className="flex items-center gap-2">
            <MapPin className="size-3.5 shrink-0" />
            <span className="line-clamp-1">{event.venue}</span>
          </li>
          <li className="flex items-center gap-2">
            <Clock className="size-3.5 shrink-0" />
            <time dateTime={event.startsAt}>{formatTime(event.startsAt)}</time>
            <span aria-hidden="true">·</span>
            <SeatsBadge seats={event.seatsAvailable} />
          </li>
        </ul>
      </div>

      <div className="perforation mt-auto" />
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <div className="eyebrow">Per ticket</div>
          <div className="font-serif text-2xl font-medium">{formatPrice(event.price)}</div>
        </div>
        <button type="button" className="btn-primary" disabled={!canBook} onClick={() => onBook(event)}>
          {reason ? buttonLabels[reason] : 'Book now'}
        </button>
      </div>
    </article>
  );
}
