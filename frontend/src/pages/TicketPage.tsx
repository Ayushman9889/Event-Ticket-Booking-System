import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CircleAlert, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link, useParams } from 'react-router-dom';
import { Barcode } from '../components/Barcode';
import { categoryStyle } from '../components/CategoryArt';
import { EmptyState } from '../components/EmptyState';
import { ShareActions } from '../components/ShareActions';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { formatPrice, formatTime, splitTitle } from '../lib/format';

/** The payload encoded in the QR code; a gate scanner would verify it against the API. */
export const ticketPayload = (b: { id: string; tickets: number; event: { code: string } }) =>
  `TICKETHUB:${b.id}:${b.event.code}:${b.tickets}`;

/** Printable e-ticket: a black ticket with red display type and a QR stub. */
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
  const [lead, last] = splitTitle(b.event.name);
  const { label } = categoryStyle(b.event.category);
  const date = new Date(b.event.startsAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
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

      <article className={`relative flex flex-col overflow-visible rounded-lg border border-line bg-[#0d0d0d] sm:flex-row ${cancelled ? 'grayscale' : ''}`}>
        {/* Vertical edge text, like the printed sample */}
        <div className="hidden w-10 shrink-0 items-center justify-center border-r border-line sm:flex">
          <span className="rotate-180 font-mono text-[10px] tracking-[0.3em] whitespace-nowrap text-muted [writing-mode:vertical-rl]">
            VALID FOR THE ENTIRE EVENT · {ref}
          </span>
        </div>

        <div className="relative flex-1 overflow-hidden p-7 sm:p-9">
          {/* Oversized red display word in the background */}
          <span className="pointer-events-none absolute -right-4 -bottom-10 font-display text-[12rem] leading-none text-red/15 select-none" aria-hidden="true">
            {label}
          </span>
          <div className="relative">
            <div className="flex items-center justify-between gap-4">
              <span className="font-display text-xl tracking-[0.14em] text-red">E-ticket · {label}</span>
              <span className="font-mono text-[11px] tracking-widest text-muted">REF {ref}</span>
            </div>
            <h1 className="mt-4 text-7xl">
              {lead}
              {last && (
                <>
                  {' '}
                  <span className="text-red">{last}</span>
                </>
              )}
            </h1>
            <p className="mt-2 font-mono text-sm text-ink-soft">{b.event.venue}</p>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {[
                ['Date', date],
                ['Doors', formatTime(b.event.startsAt)],
                ['Event code', b.event.code],
                ['Tickets', `Admits ${b.tickets}`],
                ['Paid', formatPrice(b.totalPrice)],
                ['Status', cancelled ? 'Cancelled' : 'Confirmed'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow">{k}</dt>
                  <dd className={`mt-1 font-display text-3xl leading-none ${k === 'Status' && !cancelled ? 'text-success' : ''}`}>{v}</dd>
                </div>
              ))}
            </dl>
            <Barcode value={b.id} className="mt-8 h-10 w-full max-w-sm text-ink/70" />
          </div>
        </div>

        {/* Stub */}
        <div className="flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-line-strong p-7 sm:w-64 sm:border-t-0 sm:border-l-2">
          {cancelled ? (
            <p className="text-center font-display text-4xl text-red">This ticket has been cancelled</p>
          ) : (
            <>
              <div className="rounded-md bg-white p-3">
                <QRCodeSVG value={ticketPayload(b)} size={150} level="M" role="img" aria-label="Ticket QR code" />
              </div>
              <span className="font-display text-2xl tracking-[0.2em] text-red">Admit</span>
              <span className="text-center font-mono text-[10px] tracking-widest text-muted">SHOW THIS CODE AT THE ENTRANCE</span>
            </>
          )}
        </div>
      </article>
    </div>
  );
}
