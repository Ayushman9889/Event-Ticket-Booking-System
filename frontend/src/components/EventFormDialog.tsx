import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api } from '../lib/api';
import { errorMessage, fieldErrors } from '../lib/errors';
import { toDateTimeLocal } from '../lib/format';
import { CATEGORIES, type Category, type EventInput, type TicketEvent } from '../types';
import { categoryStyles } from './CategoryArt';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

interface EventFormDialogProps {
  /** When given, the form edits this event; otherwise it creates one. */
  event?: TicketEvent;
  onClose: () => void;
}

type FormState = Record<keyof EventInput, string>;

const initialState = (e?: TicketEvent): FormState => ({
  code: e?.code ?? '',
  name: e?.name ?? '',
  description: e?.description ?? '',
  venue: e?.venue ?? '',
  category: e?.category ?? 'concert',
  startsAt: e ? toDateTimeLocal(e.startsAt) : '',
  price: e ? String(e.price) : '',
  seatsAvailable: e ? String(e.seatsAvailable) : '',
});

/** Admin form to create or update an event. */
export function EventFormDialog({ event, onClose }: EventFormDialogProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(() => initialState(event));
  const set = (key: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = useMutation({
    mutationFn: (input: EventInput) => (event ? api.updateEvent(event.id, input) : api.createEvent(input)),
    onSuccess: (saved) => {
      toast.success(event ? `Updated ${saved.name}` : `Created ${saved.name}`);
      queryClient.invalidateQueries({ queryKey: ['events'] });
      onClose();
    },
  });

  const errors = fieldErrors(save.error);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate({
      code: form.code,
      name: form.name,
      description: form.description,
      venue: form.venue,
      category: form.category as Category,
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : '',
      price: Number(form.price),
      seatsAvailable: Number(form.seatsAvailable),
    });
  };

  const field = (key: keyof FormState, label: string, input: React.ReactNode, span = false) => (
    <div className={span ? 'sm:col-span-2' : ''}>
      <label className="label" htmlFor={`event-${key}`}>
        {label}
      </label>
      {input}
      {errors[key] && <p className="mt-1 text-xs text-rose-300">{errors[key]}</p>}
    </div>
  );

  return (
    <Modal title={event ? 'Edit event' : 'Create event'} onClose={onClose} size="lg">
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
        {field('name', 'Event name', <input id="event-name" className="input" required value={form.name} onChange={set('name')} />, true)}
        {field('code', 'Event code', <input id="event-code" className="input uppercase" placeholder="e.g. ROCK-2027" required value={form.code} onChange={set('code')} />)}
        {field(
          'category',
          'Category',
          <select id="event-category" className="input" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {categoryStyles[c].label}
              </option>
            ))}
          </select>,
        )}
        {field('venue', 'Venue', <input id="event-venue" className="input" required value={form.venue} onChange={set('venue')} />, true)}
        {field('startsAt', 'Date & time', <input id="event-startsAt" type="datetime-local" className="input" required value={form.startsAt} onChange={set('startsAt')} />)}
        {field('price', 'Ticket price (₹)', <input id="event-price" type="number" min={0} step="0.01" className="input" required value={form.price} onChange={set('price')} />)}
        {field('seatsAvailable', 'Seats available', <input id="event-seatsAvailable" type="number" min={0} step={1} className="input" required value={form.seatsAvailable} onChange={set('seatsAvailable')} />)}
        {field('description', 'Description', <textarea id="event-description" rows={3} className="input resize-none" value={form.description} onChange={set('description')} />, true)}

        {save.isError && (
          <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300 sm:col-span-2">
            {errorMessage(save.error)}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending}>
            {save.isPending && <Spinner />}
            {event ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
