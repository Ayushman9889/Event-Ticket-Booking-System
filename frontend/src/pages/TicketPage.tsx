import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CircleAlert, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link, useParams } from 'react-router-dom';
import { CategoryPill } from '../components/CategoryArt';
import { EmptyState } from '../components/EmptyState';
import { ShareActions } from '../components/ShareActions';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { formatDateTime, formatPrice, formatTime } from '../lib/format';

/** The payload encoded in the QR code; a gate scanner would verify it against the API. */
export const ticketPayload = (b: { id: string; tickets: number; event: { code: string } }) =>
  `TICKETHUB:${b.id}:${b.event.code}:${b.tickets}`;

/** Printable e-ticket with a QR code for one booking. */
export function TicketPage() {
  const { id = '' } = useParams();
  const booking = useQuery({ queryKey: ['bookings', 'detail', id], queryFn: () => api.getBooking(id) });

  if (booking.isPending) return <FullPageSpinner />;
  if (booking.isError) {
    return <EmptyState icon={CircleAlert} title="Ticket not found" description={errorMessage(booking.error)} action={<Link to="/bookings" className="btn-primary">My bookings</Link>} />;
  }

  const b = booking.data;
  const cancelled = b.status === 'cancelled';
  const ref = b.id.slice(-8).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link to="/bookings" className="btn-ghost -ml-3">
          <ArrowLeft className="size-4" /> My bookings
        </Link>
        {!cancelled && (
          <div className="flex flex-wrap gap-2">
            <ShareActions event={b.event} link={false} />
            <button type="button" className="btn-primary" onClick={() => window.print()}>
              <Printer className="size-4" /> Print ticket
            </button>
          </div>
        )}
      </div>

      <article className={`card flex flex-col overflow-visible sm:flex-row ${cancelled ? 'opacity-70' : ''}`}>
        <div className="flex-1 p-7 sm:p-9">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryPill category={b.event.category} />
            <span className="eyebrow">E-ticket · Ref {ref}</span>
          </div>
          <h1 className="mt-4 text-4xl leading-tight font-medium">{b.event.name}</h1>
          <p className="mt-1 text-muted">{b.event.venue}</p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
            <div>
              <dt className="eyebrow">Date</dt>
              <dd className="mt-1 font-medium">{formatDateTime(b.event.startsAt).split(',').slice(0, 3).join(',')}</dd>
            </div>
            <div>
              <dt className="eyebrow">Time</dt>
              <dd className="mt-1 font-medium">{formatTime(b.event.startsAt)}</dd>
            </div>
            <div>
              <dt className="eyebrow">Event code</dt>
              <dd className="mt-1 font-mono text-sm font-medium">{b.event.code}</dd>
            </div>
            <div>
              <dt className="eyebrow">Tickets</dt>
              <dd className="mt-1 font-medium">Admits {b.tickets}</dd>
            </div>
            <div>
              <dt className="eyebrow">Paid</dt>
              <dd className="mt-1 font-medium">{formatPrice(b.totalPrice)}</dd>
            </div>
            <div>
              <dt className="eyebrow">Booked</dt>
              <dd className="mt-1 font-medium">{new Date(b.bookedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
            </div>
          </dl>
        </div>

        {/* Stub, separated by a vertical perforation on wide screens */}
        <div className="relative flex flex-col items-center justify-center gap-3 border-t border-dashed border-line-strong p-7 sm:w-64 sm:border-t-0 sm:border-l">
          <span className="absolute -top-2.5 -left-2.5 hidden size-5 rounded-full border border-line bg-bg sm:block" />
          <span className="absolute -bottom-2.5 -left-2.5 hidden size-5 rounded-full border border-line bg-bg sm:block" />
          {cancelled ? (
            <p className="text-center font-serif text-xl text-danger">This ticket has been cancelled</p>
          ) : (
            <>
              <div className="rounded-xl bg-white p-3">
                <QRCodeSVG value={ticketPayload(b)} size={148} level="M" role="img" aria-label="Ticket QR code" />
              </div>
              <span className="font-mono text-xs tracking-[0.2em] text-muted">{ref}</span>
              <span className="text-center text-xs text-muted">Show this code at the entrance</span>
            </>
          )}
        </div>
      </article>
    </div>
  );
}
