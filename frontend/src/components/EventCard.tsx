import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBookability, LOW_SEATS_THRESHOLD } from '../lib/eventStatus';
import { formatDay, splitTitle, formatMonth, formatNumericDate, formatPrice, formatTime, formatWeekday } from '../lib/format';
import type { TicketEvent } from '../types';
import { Barcode } from './Barcode';
import { CategoryArt, CategoryPill, type TicketTone } from './CategoryArt';

interface EventCardProps {
  event: TicketEvent;
  onBook: (event: TicketEvent) => void;
  /** Red tickets and black tickets alternate in the grid, like a printed set. */
  tone?: TicketTone;
}

const buttonLabels = { 'sold-out': 'Sold out', started: 'Event started' } as const;

export function SeatsBadge({ seats, tone = 'black' }: { seats: number; tone?: TicketTone }) {
  const base = 'rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.12em] uppercase';
  if (seats <= 0) return <span className={`${base} bg-white/10 text-muted`}>Sold out</span>;
  if (seats <= LOW_SEATS_THRESHOLD) {
    return <span className={`${base} ${tone === 'red' ? 'bg-black text-warning' : 'bg-warning text-black'}`}>Only {seats} left</span>;
  }
  return <span className={`${base} ${tone === 'red' ? 'bg-black/25 text-white' : 'bg-white/8 text-ink-soft'}`}>{seats} seats left</span>;
}

/** An event rendered as a printed ticket: barcode stub, artwork, title and a tear-off price stub. */
export function EventCard({ event, onBook, tone = 'black' }: EventCardProps) {
  const { canBook, reason } = getBookability(event);
  const red = tone === 'red';
  const [lead, last] = splitTitle(event.name);

  return (
    <article
      className={`group relative flex h-full flex-col rounded-lg transition duration-300 hover:-translate-y-1 ${
        red ? 'grain bg-ticket-red text-white shadow-[0_20px_50px_-20px_rgba(229,9,20,0.45)]' : 'border border-line bg-surface text-ink hover:border-line-strong'
      } ${canBook ? '' : 'saturate-50'}`}
    >
      {/* Barcode stub */}
      <div className="px-5 pt-4 pb-4">
        <div className={`flex justify-between font-mono text-[10px] tracking-widest ${red ? 'text-white/80' : 'text-muted'}`}>
          <span>{formatNumericDate(event.startsAt)}</span>
          <span>{formatTime(event.startsAt)}</span>
        </div>
        <Barcode value={event.code} className={`mt-2 h-9 w-full ${red ? 'text-black/85' : 'text-ink/85'}`} />
      </div>
      <div className={`perforation ${red ? 'text-white' : 'text-muted'}`} />

      {/* Artwork + date */}
      <div className="relative">
        <CategoryArt category={event.category} tone={tone} className="h-32" />
        <div className="absolute top-3 left-5 flex items-end gap-2">
          <span className="font-display text-6xl leading-[0.8]">{formatDay(event.startsAt)}</span>
          <span className={`pb-0.5 font-mono text-[10px] leading-tight font-bold tracking-widest uppercase ${red ? 'text-white/85' : 'text-muted'}`}>
            {formatMonth(event.startsAt)}
            <br />
            {formatWeekday(event.startsAt)}
          </span>
        </div>
        <div className="absolute top-3 right-4">
          <CategoryPill category={event.category} tone={tone} />
        </div>
      </div>

      {/* Title + details */}
      <div className="flex flex-1 flex-col px-5 pt-1 pb-5">
        <h3 className="text-[2.6rem]">
          <Link to={`/events/${event.id}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">
            {lead} {last && <span className="text-outline">{last}</span>}
          </Link>
        </h3>
        <div className={`mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] ${red ? 'text-white/85' : 'text-muted'}`}>
          <MapPin className="size-3.5 shrink-0" />
          <span className="line-clamp-1">{event.venue}</span>
        </div>
        <div className="mt-2.5">
          <SeatsBadge seats={event.seatsAvailable} tone={tone} />
        </div>
      </div>

      {/* Tear-off price stub */}
      <div className={`perforation mt-auto ${red ? 'text-white' : 'text-muted'}`} />
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <div className={`font-mono text-[10px] tracking-[0.16em] uppercase ${red ? 'text-white/75' : 'text-muted'}`}>Admit one</div>
          <div className="font-display text-3xl leading-none">{formatPrice(event.price)}</div>
        </div>
        <button
          type="button"
          className={red ? 'btn bg-black text-white hover:bg-black/80 disabled:bg-black/40 disabled:text-white/60 disabled:opacity-100' : 'btn-primary'}
          disabled={!canBook}
          onClick={() => onBook(event)}
        >
          {reason ? buttonLabels[reason] : 'Book now'}
        </button>
      </div>
    </article>
  );
}
