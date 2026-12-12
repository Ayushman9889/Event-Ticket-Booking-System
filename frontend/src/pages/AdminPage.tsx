import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Armchair, CalendarDays, CalendarX2, CircleAlert, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { CategoryArt, categoryStyle } from '../components/CategoryArt';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { EventFormDialog } from '../components/EventFormDialog';
import { FullPageSpinner } from '../components/Spinner';
import { api } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { formatDateTime, formatPrice } from '../lib/format';
import type { TicketEvent } from '../types';

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; event: TicketEvent }
  | { kind: 'seats'; event: TicketEvent }
  | { kind: 'delete'; event: TicketEvent }
  | null;

/** Admin console: create, edit, delete events and add seats. */
export function AdminPage() {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<DialogState>(null);
  const events = useQuery({ queryKey: ['events', 'all'], queryFn: () => api.listEvents({ includePast: true }) });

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
  const upcoming = events.data.filter((e) => new Date(e.startsAt) > now);
  const seats = upcoming.reduce((n, e) => n + e.seatsAvailable, 0);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-violet-300">Admin console</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Manage events</h1>
        </div>
        <button type="button" className="btn-primary" onClick={() => setDialog({ kind: 'create' })}>
          <Plus className="size-4" /> New event
        </button>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total events', value: events.data.length, icon: CalendarDays },
          { label: 'Upcoming', value: upcoming.length, icon: CalendarDays },
          { label: 'Open seats (upcoming)', value: seats.toLocaleString('en-IN'), icon: Armchair },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-4">
            <div className="grid size-11 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
              <Icon className="size-5" />
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</div>
              <div className="text-xl font-extrabold text-white">{value}</div>
            </div>
          </div>
        ))}
      </div>

      {events.data.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No events yet"
          description="Create your first event to start selling tickets."
          action={<button className="btn-primary" onClick={() => setDialog({ kind: 'create' })}><Plus className="size-4" /> New event</button>}
        />
      ) : (
        <div className="card divide-y divide-white/5 overflow-hidden">
          {events.data.map((event) => {
            const past = new Date(event.startsAt) <= now;
            return (
              <div key={event.id} className="flex flex-col gap-4 p-4 md:flex-row md:items-center" data-testid={`admin-event-${event.id}`}>
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <CategoryArt category={event.category} className="size-14 shrink-0 rounded-xl" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white">{event.name}</span>
                      <span className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">{event.code}</span>
                      {past && <span className="rounded-full bg-slate-500/20 px-2 py-0.5 text-[11px] font-semibold text-slate-300">Past</span>}
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-400">
                      {categoryStyle(event.category).label} · {event.venue} · {formatDateTime(event.startsAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm md:w-56 md:justify-end">
                  <div>
                    <div className="text-xs text-slate-500">Price</div>
                    <div className="font-semibold text-white">{formatPrice(event.price)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Seats</div>
                    <div className={`font-semibold ${event.seatsAvailable === 0 ? 'text-rose-300' : 'text-white'}`}>
                      {event.seatsAvailable}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn-secondary px-3" onClick={() => setDialog({ kind: 'seats', event })} aria-label={`Add seats to ${event.name}`}>
                    <Armchair className="size-4" /> <span className="md:hidden lg:inline">Seats</span>
                  </button>
                  <button type="button" className="btn-secondary px-3" onClick={() => setDialog({ kind: 'edit', event })} aria-label={`Edit ${event.name}`}>
                    <Pencil className="size-4" />
                  </button>
                  <button type="button" className="btn-secondary px-3 text-rose-300 hover:bg-rose-500/10" onClick={() => setDialog({ kind: 'delete', event })} aria-label={`Delete ${event.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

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
