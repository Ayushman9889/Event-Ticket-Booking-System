import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Armchair, CalendarX2, CircleAlert, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { categoryStyle } from '../components/CategoryArt';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { EventFormDialog } from '../components/EventFormDialog';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { formatDateTime, formatPrice } from '../lib/format';
import type { SalesStats, TicketEvent } from '../types';

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; event: TicketEvent }
  | { kind: 'seats'; event: TicketEvent }
  | { kind: 'delete'; event: TicketEvent }
  | null;

/** Revenue, tickets and the best-selling events. */
function SalesOverview({ stats }: { stats: SalesStats }) {
  const tiles = [
    { label: 'Revenue', value: formatPrice(stats.revenue) },
    { label: 'Tickets sold', value: stats.ticketsSold.toLocaleString('en-IN') },
    { label: 'Bookings', value: stats.confirmedBookings.toLocaleString('en-IN'), hint: `${stats.cancelledBookings} cancelled` },
    { label: 'Upcoming events', value: String(stats.upcomingEvents), hint: `${stats.totalEvents} total` },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <section aria-label="Sales overview" className="grid grid-cols-2 gap-4">
        {tiles.map((t, i) => (
          <div key={t.label} className={`rounded-lg p-5 ${i === 0 ? 'grain bg-ticket-red text-white' : 'border border-line bg-surface'}`}>
            <div className={`eyebrow ${i === 0 ? 'text-white/80' : ''}`}>{t.label}</div>
            <div className="mt-2 font-display text-5xl leading-none">{t.value}</div>
            {t.hint && <div className={`mt-1 font-mono text-[11px] ${i === 0 ? 'text-white/75' : 'text-muted'}`}>{t.hint}</div>}
          </div>
        ))}
      </section>
      <section aria-label="Top events" className="card p-6">
        <h2 className="text-3xl">Top events <span className="text-red">·</span> revenue</h2>
        {stats.topEvents.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No sales yet.</p>
        ) : (
          <ol className="mt-4 space-y-4">
            {stats.topEvents.map((e) => {
              const pct = Math.round(e.occupancy * 100);
              return (
                <li key={e.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-medium">{e.name}</span>
                    <span className="shrink-0 text-muted">{formatPrice(e.revenue)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div
                      className="h-1.5 flex-1 overflow-hidden rounded-sm bg-surface-3"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${e.name} occupancy`}
                    >
                      <div className="h-full bg-red" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-10 text-right font-mono text-xs text-muted">{pct}%</span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}

/** Admin console: analytics plus create, edit, delete events and add seats. */
export function AdminPage() {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<DialogState>(null);
  const events = useQuery({ queryKey: ['events', 'all'], queryFn: () => api.listEvents({ includePast: true }) });
  const stats = useQuery({ queryKey: ['events', 'stats'], queryFn: api.adminStats });

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteEvent(id),
    onSuccess: () => {
      toast.success('Event deleted');
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setDialog(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (events.isPending) return <FullPageSpinner />;
  if (events.isError) return <EmptyState icon={CircleAlert} title="Couldn't load events" description={errorMessage(events.error)} />;

  const now = new Date();

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Admin console</p>
          <h1 className="mt-2 text-7xl sm:text-8xl">
            Box <span className="text-outline text-red">office</span>
          </h1>
        </div>
        <button type="button" className="btn-primary" onClick={() => setDialog({ kind: 'create' })}>
          <Plus className="size-4" /> New event
        </button>
      </section>

      {stats.data && <SalesOverview stats={stats.data} />}

      <section className="space-y-4">
        <h2 className="text-4xl">All events</h2>
        {events.data.length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title="No events yet"
            description="Create your first event to start selling tickets."
            action={<button className="btn-primary" onClick={() => setDialog({ kind: 'create' })}><Plus className="size-4" /> New event</button>}
          />
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {events.data.map((event) => {
              const past = new Date(event.startsAt) <= now;
              return (
                <div key={event.id} className="flex flex-col gap-4 p-4 md:flex-row md:items-center" data-testid={`admin-event-${event.id}`}>
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="grid size-12 shrink-0 place-items-center rounded-md bg-red/10 text-red">{(() => { const Icon = categoryStyle(event.category).icon; return <Icon className="size-6" strokeWidth={1.5} />; })()}</div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-2xl leading-none">{event.name}</span>
                        <span className="rounded-sm bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-muted">{event.code}</span>
                        {past && <span className="rounded-sm bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-muted uppercase">Past</span>}
                      </div>
                      <p className="mt-0.5 truncate text-sm text-muted">
                        {categoryStyle(event.category).label} · {event.venue} · {formatDateTime(event.startsAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm md:w-52 md:justify-end">
                    <div>
                      <div className="eyebrow">Price</div>
                      <div className="font-display text-2xl leading-none">{formatPrice(event.price)}</div>
                    </div>
                    <div>
                      <div className="eyebrow">Seats</div>
                      <div className={`font-display text-2xl leading-none ${event.seatsAvailable === 0 ? 'text-red' : ''}`}>{event.seatsAvailable}</div>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" className="btn-secondary px-3" onClick={() => setDialog({ kind: 'seats', event })} aria-label={`Add seats to ${event.name}`}>
                      <Armchair className="size-4" /> <span className="md:hidden lg:inline">Seats</span>
                    </button>
                    <button type="button" className="btn-secondary size-10 p-0" onClick={() => setDialog({ kind: 'edit', event })} aria-label={`Edit ${event.name}`}>
                      <Pencil className="size-4" />
                    </button>
                    <button type="button" className="btn-secondary size-10 p-0 text-red hover:bg-red/15" onClick={() => setDialog({ kind: 'delete', event })} aria-label={`Delete ${event.name}`}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {dialog?.kind === 'create' && <EventFormDialog onClose={() => setDialog(null)} />}
      {dialog?.kind === 'edit' && <EventFormDialog event={dialog.event} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'seats' && <AddSeatsDialog event={dialog.event} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete event?"
          message={`"${dialog.event.name}" and all of its bookings will be permanently removed.`}
          confirmLabel="Delete event"
          pending={remove.isPending}
          onConfirm={() => remove.mutate(dialog.event.id)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
